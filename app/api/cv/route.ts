import { createHash, randomBytes } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { configured, deliver, open, origin, owner, preview, remove, resume, seal, transact } from './store'

export const fetchCache = 'force-no-store'

const day = 24 * 3600 * 1000
const hash = (text: string) => createHash('sha256').update(text).digest('hex')
const escapeHtml = (s: string) => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const reply = (status: number, message: string, details = {}) => NextResponse.json(
  { message, preview, ...details }, { status, headers: { 'Cache-Control': 'no-store' } },
)
const invalid = () => reply(400, 'Please check your details and try again.')
const unavailable = () => reply(503, 'CV requests are temporarily unavailable. Please email me directly.')
const expired = () => reply(410, 'This request has expired or has already been handled.')
const limited = () => reply(429, 'Please wait a few minutes before requesting again.')

async function requestCV(data: Record<string, unknown>, req: NextRequest) {
  if (data.website) return invalid()
  const field = (k: string) => typeof data[k] === 'string' ? data[k].trim() : ''
  const name = field('name'), email = field('email').toLowerCase()
  const company = field('company'), message = field('message')
  if (!name || name.length > 90 || company.length > 120 || message.length > 800 ||
    /[\r\n]/.test(name + company) || /[\u202a-\u202e\u2066-\u2069]/u.test(name + company + message) ||
    email.length > 254 ||
    !/^[a-z0-9_+.'%-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(email)) return invalid()

  const ip = req.headers.get('x-vercel-forwarded-for') || req.headers.get('x-real-ip') || 'local'
  const token = randomBytes(32).toString('hex')
  const id = hash(token)
  const key = 'request:' + id
  const payload = seal({ name, email, company, message }, token)
  const ipKey = hash('ip:' + ip)
  const mailKey = hash('mail:' + email)
  const saved = await transact((entries, now) => {
    const slot = [0, 1, 2, 3].map(i => ipKey + ':' + i).find(k => !entries[k])
    // Bound the number of outstanding requests even across different IPs.
    if (!slot || entries[mailKey] || Object.keys(entries).length >= 500) return { result: false }
    entries[slot] = { until: now + 600_000 }
    entries[mailKey] = { until: now + 300_000 }
    entries[key] = { until: now + day, payload }
    return { save: true, result: true }
  })
  if (!saved) return limited()

  // Keep the bearer token in the fragment, out of GET requests and access logs.
  const url = origin + '/cv/review#' + token
  const details = [
    'Name: ' + name, 'Recipient: ' + email, company && 'Company: ' + company, message && 'Message: ' + message,
  ].filter(Boolean).join('\n')
  const button = (action: string, label: string, color: string) =>
    '<a style="display:inline-block;padding:12px 18px;border-radius:24px;margin-right:8px;background:' +
    color + ';color:white;text-decoration:none" href="' + url + '-' + action + '">' + label + '</a>'
  try {
    await deliver('request-' + id, {
      to: owner, subject: 'New CV request from your portfolio',
      text: details + '\n\nReview within 24 hours.\nApprove: ' + url + '-approve\nDecline: ' + url + '-decline',
      html: '<main style="max-width:520px;margin:auto;padding:24px;background:#faf8f2;font:16px/1.55 Arial;color:#142b31">' +
        '<div style="font:12px monospace;letter-spacing:2px;color:#785337">RESHAAN GOVENDER</div>' +
        '<h2 style="font:36px Georgia;margin:16px 0">New CV request</h2>' +
        '<div style="background:#fff;border:1px solid #dde2db;border-radius:12px;padding:16px;overflow-wrap:anywhere">' +
        '<strong>' + escapeHtml(name) + '</strong><br>' + escapeHtml(email) +
        (company ? '<br>' + escapeHtml(company) : '') +
        (message ? '<p style="white-space:pre-wrap">' + escapeHtml(message) + '</p>' : '') + '</div>' +
        '<p>Check the recipient and confirm your decision on your portfolio within 24 hours. Keep these links private.</p>' +
        button('approve','Approve &amp; send CV','#195345') + button('decline','Decline','#494f53') + '</main>',
    })
  } catch {
    // Keep the IP limit, but allow this address to retry after a delivery failure.
    await transact(entries => {
      delete entries[key]
      delete entries[mailKey]
      return { save: true, result: undefined }
    })
    return unavailable()
  }
  return reply(200, preview ? 'Saved to the local preview inbox. No email was sent.' :
    'I’ll review your request and email my CV if approved.')
}

async function review(data: Record<string, unknown>) {
  const { token, action } = data
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) return expired()
  const id = hash(token)
  const key = 'request:' + id
  if (action !== 'approve' && action !== 'decline' && action !== 'review') return invalid()

  const decision = await transact<NextResponse | ReturnType<typeof open>>((entries, now) => {
    const record = entries[key]
    if (!record?.payload) return { result: expired() }
    const person = open(record.payload, token)
    if (action === 'review') {
      return { result: reply(200, 'Review request', { person, approved: !!record.approved }) }
    }
    if (action === 'decline') {
      if (record.approved) return { result: expired() }
      delete entries[key]
      return { save: true, result: reply(200, 'Declined. Your CV was not shared.') }
    }
    if ((record.sendingUntil ?? 0) > now) {
      return { result: reply(409, 'This request is being processed.') }
    }
    record.approved = true
    record.sendingUntil = now + 90_000
    return { save: true, result: person }
  })
  if (decision instanceof NextResponse) return decision
  const person = decision
  try {
    await deliver('approved-' + id, {
      to: person.email, subject: 'Reshaan Govender – CV',
      text: 'Hi ' + person.name + ',\n\nThanks for your interest in my work. I’ve attached my CV.\n\nReshaan Govender\nhttps://reshaan.com',
      attachment: await resume(),
    })
    await remove(key)
    return reply(200, preview ? 'Preview complete. The original PDF is in the local outbox.' : 'CV sent to ' + person.email)
  } catch {
    await transact(entries => {
      if (entries[key]) delete entries[key].sendingUntil
      return { save: true, result: undefined }
    })
    return reply(503, 'Delivery could not be confirmed. Please retry approval using this same link.')
  }
}

export async function POST(req: NextRequest) {
  if (!req.headers.get('content-type')?.startsWith('application/json')) return invalid()
  if (Number(req.headers.get('content-length')) > 8192) return invalid()
  const data = await req.json().catch(() => null)
  if (!data || typeof data !== 'object' || Array.isArray(data)) return invalid()
  if (!configured()) return unavailable()
  try {
    return data.action === 'request' ? await requestCV(data, req) : await review(data)
  } catch (error) {
    console.error('[cv] Store unavailable', error instanceof Error ? error.name : 'unknown')
    return unavailable()
  }
}
