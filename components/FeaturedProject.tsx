import Link from 'next/link'
import type { Project } from '@/data/projects'
import { Arrow } from './Studio'
import ProjectScene from './ProjectScene'

export default function FeaturedProject({ project, live }: { project: Project; live: boolean }) {
  const id = project.id
  const title = `project-${id}-title`

  return (
    <article id={`work-${id}`} className={`project-world world-${id}`} aria-labelledby={title}>
      <ProjectScene id={id} live={live} />
      <div className="world-content frame">
        <div className="world-copy">
          <p className="eyebrow">{project.status === 'Live' && <span className="live-dot" />}{project.kind ?? project.status}{project.year && <> <span aria-hidden="true">/</span> {project.year}</>}</p>
          <h3 id={title}>{project.name}</h3>
          <p>{project.tagline}</p>
          <div className="world-actions">
            <Link className="btn world-cta" href={`/projects/${id}`} aria-label={`Read the ${project.name} case study`}>View case study <Arrow /></Link>
            {(id === 'tradesman' || id === 'smart-x') && <Link className="world-demo-link" href={`/projects/${id}#demo`}>See the product <Arrow direction="right" /></Link>}
          </div>
        </div>
      </div>
    </article>
  )
}
