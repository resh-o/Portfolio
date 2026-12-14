import Link from 'next/link'
import type { Project } from '@/data/projects'

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="archive-row">
      <span className="mono archive-no">{project.no}</span>
      <h3>
        <Link className="project-trigger" href={`/projects/${project.id}`}>
          {project.name}
          <span className="sr-only"> case study</span>
        </Link>
      </h3>
      <p>{project.tagline}</p>
      <span className="mono archive-year">{project.year}</span>
    </article>
  )
}
