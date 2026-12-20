'use client'

import { useId, useRef, useState, type FormEvent } from 'react'
import { Check, X } from 'lucide-react'

export default function CvRequest({ className }: { className: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const [status, setStatus] = useState<'idle' | 'sending' | 'error' | 'done'>('idle')
  const [message, setMessage] = useState('')
  const [preview, setPreview] = useState(false)

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === 'sending') return
    const form = e.currentTarget
    setStatus('sending')
    try {
      const response = await fetch('/api/cv', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), action: 'request' }),
      })
      const data = await response.json()
      setMessage(data.message)
      setPreview(data.preview)
      setStatus(response.ok ? 'done' : 'error')
      if (response.ok) form.reset()
    } catch {
      setStatus('error')
      setMessage('I couldn’t receive your request. Please try again or email me directly.')
    }
  }

  return <>
    <button type="button" className={className + ' cv-trigger'} aria-haspopup="dialog"
      onClick={() => {
        if (status !== 'sending') setStatus('idle')
        dialog.current?.showModal()
      }}>Request CV</button>
    <dialog className="cv-box" ref={dialog} aria-labelledby={title}
      onClick={e => { if (e.target === dialog.current) dialog.current.close() }}>
      <div className="cv-inner">
        <button className="cv-close" type="button" aria-label="Close" onClick={() => dialog.current?.close()}><X size={20}/></button>
        <div className="cv-kicker">Reshaan Govender</div>
        {status === 'done' ? <div role="status">
          <h2 id={title}>{preview ? 'Preview saved' : 'Request received'}</h2>
          <p>{message}</p>
          <button className="cv-action" type="button" onClick={() => dialog.current?.close()}><Check size={18}/> Done</button>
        </div> : <>
          <h2 id={title}>Request my CV</h2>
          <p>I review each request personally. If approved, you’ll receive a PDF at the email address below.</p>
          <form onSubmit={submit}>
            <label>Name<input name="name" required autoComplete="name" maxLength={90} pattern=".*\S.*" /></label>
            <label>Email<input name="email" required type="email" autoComplete="email" maxLength={254} /></label>
            <label>Company <span>(optional)</span><input name="company" autoComplete="organization" maxLength={120}/></label>
            <label>Message <span>(optional)</span><textarea name="message" rows={3} maxLength={800} placeholder="What role or project do you have in mind?"/></label>
            <input hidden tabIndex={-1} name="website" autoComplete="off" aria-hidden="true"/>
            {status === 'error' && <p role="alert">{message} <a href="mailto:reshaangovender@gmail.com">Email Reshaan</a></p>}
            <button className="cv-action" disabled={status==='sending'}>{status==='sending' ? 'Sending…' : 'Send request'}</button>
          </form>
        </>}
      </div>
    </dialog>
  </>
}
