import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import { BlobPreconditionFailedError, get, put } from '@vercel/blob'
import { Resend } from 'resend'

export const preview = process.env.CV_PREVIEW === '1' && !process.env.VERCEL
const sender = process.env.CV_FROM?.trim()
export const owner = 'reshaangovender@gmail.com'
export const origin = preview ? 'http://127.0.0.1:' + (process.env.PORT || '3000') : 'https://www.reshaan.com'
const outbox = join(process.cwd(), 'out', 'cv-outbox')
const statePath = 'cv/state.json'
const blobOptions = { access: 'private', useCache: false } as const

export function configured() {
  if (preview) return Boolean(process.env.CV_FILE)
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN && sender && process.env.RESEND_API_KEY)
}

// A request can only be opened with the random key in the owner's email.
// The storage index uses its digest, never the key itself.
export type Applicant = { name: string; email: string; company: string; message: string }
export function seal(person: Applicant, token: string) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', Buffer.from(token, 'hex'), iv)
  const body = Buffer.concat([cipher.update(JSON.stringify(person)), cipher.final()])
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64')
}

export function open(value: string, token: string): Applicant {
  const bytes = Buffer.from(value, 'base64')
  const cipher = createDecipheriv('aes-256-gcm', Buffer.from(token, 'hex'), bytes.subarray(0, 12))
  cipher.setAuthTag(bytes.subarray(12, 28))
  return JSON.parse(Buffer.concat([cipher.update(bytes.subarray(28)), cipher.final()]).toString())
}

type Entry = { until: number; payload?: string; approved?: boolean; sendingUntil?: number }
type Entries = Record<string, Entry>
let local: Entries = {}

// A single conditional write commits both the limits and the request, or
// claims a decision. Concurrent callers must recheck against the latest file.
// The callback has no side effects outside the supplied entries.
export async function transact<T>(update: (entries: Entries, now: number) => { result: T; save?: boolean }): Promise<T> {
  for (let attempt = 0; attempt < 5; attempt++) {
    let entries = local
    let etag: string | undefined
    if (!preview) {
      const file = await get(statePath, blobOptions)
      if (file?.statusCode !== 200 || !file.blob.etag) throw new Error('CV storage unavailable')
      etag = file.blob.etag
      entries = (await new Response(file.stream).json()).entries
    }
    const now = Date.now()
    for (const [key, item] of Object.entries(entries)) if (item.until <= now) delete entries[key]
    const change = update(entries, now)
    if (!change.save) return change.result
    if (preview) {
      local = entries
      return change.result
    }
    try {
      await put(statePath, JSON.stringify({ entries }), {
        access: 'private', addRandomSuffix: false, allowOverwrite: true, ifMatch: etag,
      })
      return change.result
    } catch (error) {
      if (!(error instanceof BlobPreconditionFailedError)) throw error
    }
  }
  throw new Error('CV store busy')
}

export function remove(key: string) {
  return transact(entries => {
    delete entries[key]
    return { save: true, result: undefined }
  })
}

export async function resume() {
  if (preview) return readFile(process.env.CV_FILE!)
  const file = await get('cv/document.pdf', blobOptions)
  if (file?.statusCode !== 200) throw new Error('Missing CV')
  const bytes = Buffer.from(await new Response(file.stream).arrayBuffer())
  if (bytes.subarray(0,5).toString() !== '%PDF-') throw new Error('Invalid document')
  return bytes
}

type Letter = { to: string; subject: string; text: string; html?: string; attachment?: Buffer }
export async function deliver(id: string, mail: Letter) {
  const { attachment, ...message } = mail
  if (preview) {
    await mkdir(outbox, { recursive: true, mode: 0o700 })
    if (attachment) {
      await writeFile(join(outbox, id + '.pdf'), attachment, { mode: 0o600 })
    }
    await writeFile(join(outbox, id + (mail.html ? '.html' : '.txt')),
      mail.html || ('To: ' + mail.to + '\n' + mail.text), { mode: 0o600 })
    return
  }
  const client = new Resend(process.env.RESEND_API_KEY?.trim())
  const send = (from: string, idempotencyKey: string) => client.emails.send({
    ...message, from,
    attachments: attachment ? [{ filename: 'Reshaan-Govender-CV.pdf', content: attachment.toString('base64') }] : undefined,
  }, { idempotencyKey })
  let result = await send(sender!, id)
  // The contact form's testing sender is allowed only for the account owner.
  // Never redirect a visitor's CV or retry an ambiguous network failure.
  if (mail.to === owner && result.error?.statusCode === 403 &&
      /domain.*verif|verify.*domain/i.test(result.error.message)) {
    console.warn('[cv] Sender domain unavailable. Using owner-only mail.')
    result = await send('Reshaan Govender <onboarding@resend.dev>', id + '-owner')
  }
  if (result.error || !result.data?.id) {
    // Provider messages may include an email address. Record the category only.
    const reason = result.error?.message || ''
    const category = /api key/i.test(reason) ? 'api-key'
      : /domain.*verif|verify.*domain/i.test(reason) ? 'sender-domain'
      : /from/i.test(reason) ? 'from-address'
      : /permission|restricted/i.test(reason) ? 'permission'
      : /idempotency/i.test(reason) ? 'idempotency'
      : /attachment/i.test(reason) ? 'attachment'
      : /recipient|to. field/i.test(reason) ? 'recipient' : 'other'
    console.error('[cv] Resend delivery failed', result.error?.statusCode, result.error?.name, category)
    throw new Error('Email unavailable')
  }
}
