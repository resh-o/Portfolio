'use client'

import { useEffect, useState } from 'react'

type Person = { name: string; email: string; company: string; message: string }

async function post(token: string, action: string) {
  const response = await fetch('/api/cv', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, action }),
  })
  return { ok: response.ok, status: response.status, ...await response.json() }
}

export default function Decision() {
  const [person, setPerson] = useState<Person>()
  const [token, setToken] = useState('')
  const [decline, setDecline] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('Checking the link…')
  const [approved, setApproved] = useState(false)

  useEffect(() => {
    const [secret, intent] = location.hash.slice(1).split('-')
    if (!/^[a-f0-9]{64}$/.test(secret)) {
      setMessage('Open the private review link in your email.')
      return
    }
    let active = true
    post(secret,'review').then(data => {
      if (!active) return
      if (!data.ok) return setMessage(data.message)
      setPerson(data.person)
      setToken(secret)
      setDecline(intent === 'decline' && !data.approved)
      setApproved(data.approved)
      setMessage(data.preview ? 'Local preview. No email will be sent.' : '')
    }).catch(() => { if (active) setMessage('Unable to load the request. Please try again.') })
    return () => { active = false }
  }, [])

  async function confirm() {
    if (busy) return
    setBusy(true)
    try {
      const data = await post(token, decline ? 'decline' : 'approve')
      setMessage(data.message)
      if (data.ok || data.status === 410) {
        setPerson(undefined)
        history.replaceState(null, '', location.pathname)
      } else if (!decline) setApproved(true)
    } catch {
      setMessage('Connection interrupted. Reopen your email link to check the request.')
      setPerson(undefined)
    } finally {
      setBusy(false)
    }
  }

  return <>
    {person && <div className="cv-person">
      <strong>{person.name}</strong>
      {person.company && <div>{person.company}</div>}
      {person.message && <p>{person.message}</p>}
      <hr />
      <p>Recipient</p>
      <strong dir="ltr">{person.email}</strong>
    </div>}
    <p role="status">{message}</p>
    {person && <>
      <p>{decline ? 'Declining closes this request without sharing your CV.' :
        'Send your original PDF, including your phone number, to the email address shown above?'}</p>
      <button type="button" className="cv-action" disabled={busy} onClick={confirm}>
        {busy ? 'Processing…' : decline ? 'Confirm decline' : approved ? 'Retry delivery' : 'Approve & send CV'}
      </button>
      {!approved && <button className="cv-alternate" disabled={busy} onClick={() => setDecline(!decline)}>
        {decline ? 'Review for approval instead' : 'Decline instead'}
      </button>}
    </>}
  </>
}
