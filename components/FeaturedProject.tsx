import type { Project } from '@/data/projects'
import { Arrow } from './Studio'
import ProjectScene from './ProjectScene'

export default function FeaturedProject({ project, live, onOpen }: { project: Project; live: boolean; onOpen: () => void }) {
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
          <button type="button" className="btn world-cta" onClick={onOpen} aria-label={`Open ${project.name} case study`}>View case study <Arrow /></button>
        </div>
      </div>
    </article>
  )
}
