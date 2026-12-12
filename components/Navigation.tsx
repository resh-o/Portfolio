'use client'

import { useEffect, useRef, useState } from 'react'
import ThemeToggle from './ThemeToggle'
import { Arrow, Wordmark } from './Studio'

const links = [
  ['Work', '#work'], ['Library', '#library'], ['About', '#about'], ['Education', '#education'], ['Toolkit', '#skills'],
]

export default function Navigation() {
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const dismiss = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    const outside = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('keydown', dismiss)
    document.addEventListener('pointerdown', outside)
    return () => {
      window.removeEventListener('keydown', dismiss)
      document.removeEventListener('pointerdown', outside)
    }
  }, [open])

  return (
    <header className="masthead" ref={header}>
      <a className="skip" href="#main-content">Skip to content</a>
      <nav className="frame nav-inner" aria-label="Main navigation">
        <Wordmark />
        <div className="desktop-links">{links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}</div>
        <div className="nav-actions"><ThemeToggle /><a href="#contact" className="nav-cta" onClick={() => setOpen(false)}>Get in touch <Arrow /></a>
          <button className="menu-button" ref={trigger} aria-controls="mobile-links" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
        </div>
        <div id="mobile-links" className="mobile-links" hidden={!open}>{[...links, ['Contact', '#contact']].map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label} <Arrow /></a>)}</div>
      </nav>
      <div className="reading-progress" aria-hidden="true" />
    </header>
  )
}
