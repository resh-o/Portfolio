'use client'

import { useEffect, useRef, useState } from 'react'
import ThemeToggle from './ThemeToggle'
import { HomeLogo } from './Studio'

const links = [
  ['Work', '/#work'], ['About', '/#about'], ['Archive', '/#library'], ['Education', '/#education'], ['Skills', '/#skills'],
]

export default function Navigation({ overlayWork = false }: { overlayWork?: boolean }) {
  const [surface, setSurface] = useState(overlayWork ? 'scene' : 'page')
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const work = overlayWork && document.getElementById('work')
    if (!work) return
    // Cover outgoing captions just before they reach the header.
    const summaries = work.querySelectorAll('.chapter-card')
    let observer: IntersectionObserver
    const watchHeader = () => {
      observer?.disconnect()
      const visible = new Set<Element>()
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target)
          else visible.delete(entry.target)
        }
        setSurface(!visible.has(work) ? 'page' : visible.size > 1 ? 'summary' : 'scene')
      }, { rootMargin: `-110px 0px -${Math.max(0, window.innerHeight - 290)}px 0px` })
      observer.observe(work)
      summaries.forEach(summary => observer.observe(summary))
    }
    watchHeader()
    window.addEventListener('resize', watchHeader)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', watchHeader)
    }
  }, [overlayWork])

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
    <header className="masthead" ref={header} data-surface={open ? 'page' : surface}>
      <a className="skip" href="#main-content">Skip to content</a>
      <nav className="frame nav-inner" aria-label="Main navigation">
        <HomeLogo />
        <div className="desktop-links">{links.slice(0, 3).map(([label, href]) => <a key={href} href={href}>{label}</a>)}</div>
        <div className="nav-actions">
          <ThemeToggle />
          <a href="/#contact" className="nav-cta" onClick={() => setOpen(false)}>Get in touch</a>
          <button className="menu-button" ref={trigger} aria-controls="mobile-links" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
        </div>
        <div id="mobile-links" className="mobile-links" hidden={!open}>
          {[...links, ['Contact', '/#contact']].map(([label, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
          ))}
        </div>
      </nav>
    </header>
  )
}
