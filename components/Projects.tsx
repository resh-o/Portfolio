'use client'

import { useState } from 'react'
import { featuredProjects, projects, type Project } from '@/data/projects'
import FeaturedProject from './FeaturedProject'
import ProjectCard from './ProjectCard'
import ProjectModal from './ProjectModal'
import { Arrow, SectionHeading } from './Studio'

export default function Projects() {
  const [active, setActive] = useState<Project | null>(null)
  const [query, setQuery] = useState('')
  const words = query.trim().toLowerCase().split(/\s+/)
  const nameQuery = query.toLowerCase().replace(/[.\s-]/g, '')
  const matches = projects.filter(project => {
    const entry = [project.name, project.tagline, ...project.tech].join(' ').toLowerCase()
    const name = project.name.toLowerCase().replace(/[.\s-]/g, '')
    return (nameQuery.length > 0 && name.includes(nameQuery)) || words.every(word => entry.includes(word))
  })

  return (
    <>
      <section id="work" className="project-showcase" aria-label="Selected work">
        <div className="frame work-heading">
          <SectionHeading aside={<a className="text-link" href="#library">Project library <Arrow direction="down" /></a>}>Selected work</SectionHeading>
        </div>
        <div className="project-worlds">
          {featuredProjects.map(project => (
            <FeaturedProject key={project.id} project={project} onOpen={() => setActive(project)} />
          ))}
        </div>
      </section>
      <section id="library" className="frame section" aria-label="Project library">
        <SectionHeading>Project library</SectionHeading>
        <div className="library-tools">
          <label className="search-field">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" />
            </svg>
            <span className="sr-only">Search projects by name or technology</span>
            <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search by name or technology" />
          </label>
          <span className="mono" role="status">{matches.length} {matches.length === 1 ? 'project' : 'projects'}</span>
        </div>
        <div className="archive">
          {matches.map(project => (
            <ProjectCard key={project.id} project={project} onOpen={() => setActive(project)} />
          ))}
          {matches.length === 0 && <div className="empty-results"><p>No projects match “{query}”.</p><button className="text-link" onClick={() => setQuery('')}>Clear search</button></div>}
        </div>
      </section>
      {active && <ProjectModal project={active} onClose={() => setActive(null)} />}
    </>
  )
}
