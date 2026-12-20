// Run in a separate Node process after next build. The mock never contacts Vercel Blob or Resend.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { readFile } from 'node:fs/promises'

const server = resolve('.next/server/app/api/cv')
const trace = await readFile(resolve(server, 'route.js.nft.json'), 'utf8')
assert(!trace.includes('cv-outbox') && !trace.includes('.pdf'), 'Private files in route trace')
Object.assign(process.env, {
  VERCEL: '1', CV_PREVIEW: '1', CV_FROM: 'portfolio@example.invalid',
  RESEND_API_KEY: 'fake', BLOB_READ_WRITE_TOKEN: 'vercel_blob_rw_demo_dummy',
})
const pdf = Buffer.from('%PDF-1.4\nDummy test fixture')
let state
let version = 1
const sent = []
let rejectOnce = false
let unverified = false
const { MockAgent, setGlobalDispatcher } = createRequire(import.meta.url)('undici')
const mock = new MockAgent()
mock.disableNetConnect()
setGlobalDispatcher(mock)
mock.get('https://demo.private.blob.vercel-storage.com')
  .intercept({ path: /^\/cv\/.*[?]cache=0$/ })
  .reply(({ path }) => {
    if (path.startsWith('/cv/document.pdf')) return { statusCode: 200, data: pdf }
    if (!state) return { statusCode: 404, data: '' }
    return { statusCode: 200, data: JSON.stringify(state), responseOptions: { headers: { etag: String(version) } } }
  }).persist()
mock.get('https://vercel.com').intercept({ path: /^\/api\/blob/, method: 'PUT' })
  .reply(({ headers, body }) => {
    assert.equal(headers['x-if-match'], String(version))
    assert.equal(headers['x-vercel-blob-access'], 'private')
    state = JSON.parse(body)
    version++
    return { statusCode: 200, data: { url: 'https://demo.private.blob.vercel-storage.com/cv/state.json', etag: String(version) } }
  }).persist()
globalThis.fetch = async (url, opts) => {
  const body = JSON.parse(opts.body)
  assert.equal(url, 'https://api.resend.com/emails')
  const id = new Headers(opts.headers).get('Idempotency-Key')
  assert(id)
  sent.push({ body, id })
  if (unverified && body.from === process.env.CV_FROM) {
    return Response.json({ message: 'The domain is not verified', statusCode: 403, name: 'validation_error' }, { status: 403 })
  }
  if (rejectOnce) {
    rejectOnce = false
    return Response.json({ message: 'Temporary outage' }, { status: 503 })
  }
  return Response.json({ id: 'ok' })
}
const { POST } = createRequire(import.meta.url)(resolve(server, 'route.js')).routeModule.userland
async function post(action, data) {
  const res = await POST(new Request('https://www.reshaan.com/api/cv', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, ...data }),
  }))
  const result = await res.json()
  assert.equal(result.preview, false)
  return res.status
}
assert.equal(await post('request', { name: 'Test', email: 'no-file@example.invalid' }), 503)
assert.equal(sent.length, 0)
state = { entries: {} }
const email = 'hiring@example.invalid'
assert.equal(await post('request', { name: 'Test', email }), 200)
assert.equal(sent.length, 1)
const request = sent[0].body
assert.equal(request.to, 'reshaangovender@gmail.com')
assert.equal(request.attachments, undefined)
const token = request.html.match(/https:\/\/www\.reshaan\.com\/cv\/review#([a-f0-9]{64})-approve/)[1]
assert(!JSON.stringify(state).includes(token))
assert(!JSON.stringify(state).includes(email))
assert.equal(await post('review', { token }), 200)
assert.equal(sent.length, 1)
rejectOnce = true
assert.equal(await post('approve', { token }), 503)
assert.equal(await post('decline', { token }), 410)
assert.equal(await post('approve', { token }), 200)
assert.equal(sent.length, 3)
assert.equal(sent[1].id, sent[2].id)
assert.equal(sent[2].body.to, email)
assert.equal(sent[2].body.attachments[0].content, pdf.toString('base64'))
assert.equal(await post('approve', { token }), 410)
assert.equal(sent.length, 3)
console.log('Private build trace, missing storage, owner review, mocked provider failure and safe retry passed.')

unverified = true
assert.equal(await post('request', { name: 'Test', email: 'another@example.invalid' }), 200)
assert.equal(sent.length, 5)
assert.equal(sent[4].body.to, 'reshaangovender@gmail.com')
assert.match(sent[4].body.from, /onboarding@resend.dev/)
assert.equal(sent[4].body.attachments, undefined)
const nextToken = sent[4].body.html.match(/review#([a-f0-9]{64})-approve/)[1]
assert.equal(await post('approve', { token: nextToken }), 503)
assert.equal(sent.length, 6)
assert.equal(sent[5].body.to, 'another@example.invalid')
assert.equal(sent[5].body.from, process.env.CV_FROM)
console.log('Sender fallback is limited to the owner.')
