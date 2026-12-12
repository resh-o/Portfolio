import Link from 'next/link'
import type { Project } from '@/data/projects'
import { Arrow } from './Studio'

export default function ProjectCard({ project }: { project: Project }) {
  return <article className="archive-row">
    <h3><Link className="project-trigger" href={`/projects/${project.id}`}>{project.name}<span className="sr-only"> case study</span></Link></h3>
    <p>{project.tagline}</p><span className="mono">{project.year}</span><Arrow />
  </article>
}
