import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { createHash, randomUUID } from 'node:crypto'
const port = process.argv[2] || '3000'
assert(/^\d{1,5}$/.test(port))
assert(process.env.CV_FILE && process.env.CV_PREVIEW === '1' && !process.env.VERCEL)
const base = 'http://127.0.0.1:' + port
const box = pathToFileURL(process.cwd() + '/out/cv-outbox/')
const list=async()=>readdir(box).catch(()=>[])
async function post(data) {
  const res=await fetch(base+'/api/cv',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
  return {status:res.status, ...await res.json()}
}
const probe = await post({ action: 'review', token: '00'.repeat(32) })
assert.equal(probe.preview, true, 'Tests require a local preview server.')
assert.equal(probe.status, 410)
const home=await (await fetch(base)).text()
assert.equal(home.match(/>Request CV</g).length,2)
assert(!home.includes('Download CV'))
for (const path of ['/reshaan-govender-cv.pdf','/out/cv-outbox/','/api/cv']) {
  const res=await fetch(base+path)
  assert([404,405].includes(res.status),path)
}
const request={action:'request',name:'Local <script> & test',company:'Studio',message:'Hello',email:randomUUID()+'@example.invalid'}
assert.equal((await post({...request,email:'bad-address'})).status,400)
assert.equal((await post({...request,website:'bot'})).status,400)
assert.equal((await post({action:'approve',token:'ab'.repeat(32)})).status,410)
console.log('Both buttons, private PDF, invalid input, honeypot and invalid tokens passed')
async function submit() {
  const prev=await list()
  const res=await post(request)
  assert.equal(res.preview,true)
  assert.equal(res.status,200,JSON.stringify(res))
  const name=(await list()).find(x=>!prev.includes(x)&&x.endsWith('.html'))
  const text=await readFile(new URL(name,box),'utf8')
  assert(text.includes('&lt;script&gt;') && !text.includes('<script>') && !text.includes('application/pdf'))
  assert(text.includes('Approve &amp; send CV') && text.includes('Decline'))
  const token=text.match(/review#([0-9a-f]+)-approve/)[1]
  const id=createHash('sha256').update(token).digest('hex')
  const path=new URL('approved-'+id+'.pdf',box)
  const review = await fetch(base+'/cv/review#'+token+'-approve')
  assert.equal(review.status,200)
  assert.equal(review.headers.get('x-frame-options'), 'DENY')
  assert.equal(review.headers.get('referrer-policy'), 'no-referrer')
  assert.equal((await post({action:'review',token})).person.email,request.email)
  await assert.rejects(readFile(path))
  return {path,token}
}
const first=await submit()
assert.equal((await post(request)).status,429)
const approve={action:'approve',token:first.token,email:'substitution@example.invalid'}
const results=await Promise.all([post(approve),post(approve)])
assert.equal(results.filter(x=>x.status===200).length,1)
assert.equal((await post(approve)).status,410)
const file=await readFile(first.path)
assert(file.equals(await readFile(process.env.CV_FILE)))
assert((await readFile(new URL(first.path.href.replace('.pdf','.txt')),'utf8')).startsWith('To: '+request.email+'\n'))
console.log('Rate limit, safe GET, double approval, retry rejection, recipient binding and original PDF passed', file.length)
request.email=randomUUID()+'@example.invalid'
const second=await submit()
assert.equal((await post({action:'decline',token:second.token})).status,200)
assert.equal((await post({action:'approve',token:second.token})).status,410)
await assert.rejects(readFile(second.path))
console.log('Decline and replay protection passed')
