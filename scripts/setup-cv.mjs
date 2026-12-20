import { readFile } from 'node:fs/promises'
import { get, put } from '@vercel/blob'
import assert from 'node:assert/strict'

const { CV_FILE } = process.env
if (!CV_FILE) throw new Error('Set CV_FILE to your private PDF path.')
const pdf = await readFile(CV_FILE)
if (pdf.subarray(0, 5).toString() !== '%PDF-') throw new Error('Expected a PDF.')
if (!process.argv.includes('--upload')) {
  console.log('PDF located. No upload performed.')
  process.exit(0)
}
const options = { access: 'private', useCache: false }
const path = 'cv/document.pdf'
async function initialise(name, body) {
  let result = await get(name, options)
  if (!result) {
    await put(name, body, { access: 'private', addRandomSuffix: false, allowOverwrite: false })
    result = await get(name, options)
  }
  assert.equal(result?.statusCode, 200)
  assert(new URL(result.blob.url).hostname.endsWith('.private.blob.vercel-storage.com'))
  return result
}
const result = await initialise(path, pdf)
const data = Buffer.from(await new Response(result.stream).arrayBuffer())
assert(data.equals(pdf), 'A different CV is already stored. No files were replaced.')
const res = await fetch(result.blob.url, { method:'HEAD', redirect:'manual' })
assert([401,403,404].includes(res.status), 'Expected unauthenticated access to be denied.')
const state = await initialise('cv/state.json', JSON.stringify({ entries: {} }))
assert((await new Response(state.stream).json()).entries)
console.log('Private document verified byte for byte. Anonymous status', res.status, 'and request store ready.')
