import { type ReactNode } from 'react'

export function Arrow({ direction = 'up-right' }: { direction?: 'up-right' | 'right' | 'down' | 'up' }) {
  return (
    <svg className={`arrow arrow-${direction}`} width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 19 19 5M6 5h13v13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function HomeLogo() {
  return (
    <a className="home-logo" href="/#top" aria-label="Reshaan Govender, back to top">
      <span className="brand-symbol" aria-hidden="true" />
      <span className="brand-name">Reshaan Govender</span>
    </a>
  )
}

export function SectionHeading({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return <div className="section-heading"><h2>{children}</h2>{aside && <span className="mono">{aside}</span>}</div>
}

export function Tags({ items }: { items: string[] }) {
  return <ul className="tags">{items.map(item => <li key={item}>{item}</li>)}</ul>
}
