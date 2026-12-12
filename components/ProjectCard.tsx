import type { Project } from '@/data/projects'
import { Arrow } from './Studio'

export default function ProjectCard({ project, onOpen }: { project: Project; onOpen: () => void }) {
  return <article className="archive-row">
    <h3><button className="project-trigger" onClick={onOpen}>{project.name}<span className="sr-only"> case study</span></button></h3>
    <p>{project.tagline}</p><span className="mono">{project.year}</span><Arrow />
  </article>
}
