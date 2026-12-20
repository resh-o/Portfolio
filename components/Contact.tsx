'use client'

import CvRequest from './CvRequest'
import { useState, FormEvent } from 'react'

const EMAIL = 'reshaangovender@gmail.com'

const socials = [
  { label: 'GitHub', href: 'https://github.com/resh-o' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/reshaan' },
]

type FormState = 'idle' | 'loading' | 'success' | 'error'
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const empty = { name: '', email: '', message: '' }

export default function Contact() {
  const [state, setState] = useState<FormState>('idle')
  const [copied, setCopied] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [values, setValues] = useState(empty)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const { name, email, message } = values
    if (!name.trim()) return setErrorMsg('Please enter your name.')
    if (!emailRe.test(email.trim())) return setErrorMsg('Please enter a valid email address.')
    if (!message.trim()) return setErrorMsg('Please enter a message.')

    setState('loading')
    setErrorMsg('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), message: message.trim() }),
      })
      if (res.ok) {
        setState('success')
        setValues(empty)
      } else {
        const data = await res.json().catch(() => ({}))
        setErrorMsg((data as { error?: string }).error ?? 'Failed to send. Please email me directly.')
        setState('error')
      }
    } catch {
      setErrorMsg('Network error. Please email me directly.')
      setState('error')
    }
  }

  const set =
    (field: keyof typeof empty) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValues((v) => ({ ...v, [field]: e.target.value }))
      if (state === 'error') {
        setState('idle')
        setErrorMsg('')
      }
    }

  return (
    <section id="contact" className="contact-panel">
      <div className="frame section">
        <div className="contact-grid">
          <div className="contact-info">
            <h2>Let’s build something.</h2>
            <p className="prose">Have a project or a role in mind? I’d like to hear about it.</p>
            <a href={`mailto:${EMAIL}`} className="email-link">{EMAIL}</a>
            <div className="contact-meta">
              <CvRequest className="text-link" />
              <button
                type="button"
                className="text-link"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(EMAIL)
                    setCopied(true)
                    setTimeout(() => setCopied(false), 2000)
                  } catch {
                    setCopied(false)
                  }
                }}
              >
                {copied ? 'Copied' : 'Copy email'}
              </button>
              {socials.map(s => (
                <a key={s.label} className="text-link" href={s.href} target="_blank" rel="noreferrer">
                  {s.label}
                </a>
              ))}
            </div>
          </div>
          {state === 'success' ? (
            <div className="form-success" role="status">
              <h3>Message sent.</h3>
              <p>Thanks for reaching out. I’ll get back to you soon.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="contact-form">
              <label>Name<input id="name" autoComplete="name" required placeholder="Your name" value={values.name} onChange={set('name')} /></label>
              <label>Email<input id="email" type="email" autoComplete="email" required placeholder="you@example.com" value={values.email} onChange={set('email')} /></label>
              <label className="wide">Message<textarea id="message" required rows={4} placeholder="What are you working on?" value={values.message} onChange={set('message')} /></label>
              {errorMsg && <p className="form-error wide" role="alert">{errorMsg}</p>}
              <button className="btn primary" disabled={state === 'loading'}>
                {state === 'loading' ? 'Sending…' : 'Send message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
