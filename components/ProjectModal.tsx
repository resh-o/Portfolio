'use client'

import { useEffect, useRef } from 'react'
import type { Project } from '@/data/projects'
import Image from 'next/image'
import { Arrow, Tags } from './Studio'

export default function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const opener = document.activeElement as HTMLElement | null
    const previous = document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = previous
      opener?.focus({ preventScroll: true })
    }
  }, [])

  return <dialog ref={ref} className="case-dialog" aria-labelledby="case-title" onCancel={onClose} onClick={e => {
    if (e.target === e.currentTarget) onClose()
  }}>
    <div className="case-inner">
      <div className="case-bar"><span className="eyebrow">Case study · {project.kind ?? project.status}</span><button onClick={onClose} className="close-button" autoFocus>Close</button></div>
      <div className="case-body"><h2 id="case-title">{project.name}</h2><p>{project.description}</p>
        {project.id === 'tradesman' && <div className="case-screens">
          <Image src="/work/tradesman-quotes.webp" width={1200} height={750} unoptimized alt="Tradesman quoting dashboard" />
          <Image src="/work/tradesman-document.webp" width={1200} height={750} unoptimized alt="Itemised quote document generated in Tradesman" />
        </div>}
        {project.demo && <video className="project-demo" controls playsInline preload="none" poster={project.demo.poster} src={project.demo.video} aria-label={project.name + ' dashboard walkthrough'} />}
        {project.contribution && <><h3>My contribution</h3><p>{project.contribution}</p></>}
        {project.metrics && <dl className="metrics">{project.metrics.map(m => <div key={m.label}><dt>{m.label}</dt><dd>{m.value}</dd></div>)}</dl>}
        <h3>The problem</h3><p>{project.problem}</p>
        <h3>Key features</h3><ul className="feature-list">{project.features.map(f => <li key={f}>{f}</li>)}</ul>
        <h3>Tech stack</h3><Tags items={project.tech} />
        {project.learned && <><h3>What I learned</h3><p>{project.learned}</p></>}
        {(project.liveSiteUrl || project.github || project.privateRepo) && <div className="actions">
          {project.liveSiteUrl && <a className="btn primary" href={project.liveSiteUrl} target="_blank" rel="noreferrer">Live site <Arrow /></a>}
          {project.github && <a className="text-link" href={project.github} target="_blank" rel="noreferrer">GitHub <Arrow /></a>}
          {project.privateRepo && <span className="mono">Private repository</span>}
        </div>}
      </div>
    </div>
  </dialog>
}
