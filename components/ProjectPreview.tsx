'use client'

import { useState } from 'react'
import Image from 'next/image'
import { featuredProjects } from '@/data/projects'
import { Arrow } from './Studio'

const covers: Record<string, { src: string; position: string }> = {
  tradesman: { src: '/work/workshop.webp', position: '60% 50%' },
  'smart-hydro': { src: '/work/scenes/smart-hydro.webp', position: '40% 50%' },
  'smart-x': { src: '/work/scenes/smart-x.webp', position: '62% 50%' },
  odyssey: { src: '/work/scenes/odyssey.webp', position: '40% 50%' },
}

export default function ProjectPreview() {
  const [active, setActive] = useState(0)
  const project = featuredProjects[active]
  const cover = covers[project.id]

  return (
    <div className="project-preview">
      <a href={`#work-${project.id}`} className="preview-art" aria-label={`Explore ${project.name}`}>
        <Image key={cover.src} src={cover.src} alt="" fill priority={active === 0}
          sizes="(max-width: 760px) 90vw, 52vw" style={{ objectPosition: cover.position }} />
        <span className="preview-caption">
          <span><small className="eyebrow">{project.year} · {project.kind ?? project.status}</small><strong>{project.name}</strong></span>
          <span className="preview-arrow"><Arrow /></span>
        </span>
      </a>
      <div className="preview-controls" role="group" aria-label="Preview a project">
        {featuredProjects.map((entry, index) => (
          <button key={entry.id} type="button" aria-pressed={index === active}
            onClick={() => setActive(index)}>{entry.name}</button>
        ))}
      </div>
    </div>
  )
}
