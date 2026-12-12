'use client'

import { useState } from 'react'
import { featuredProjects, projects, type Project } from '@/data/projects'
import FeaturedProject from './FeaturedProject'
import ProjectCard from './ProjectCard'
import ProjectModal from './ProjectModal'
import { SectionHeading } from './Studio'
import { useActiveWorld } from './useActiveWorld'

export default function Projects() {
  const { activeWorld, worlds } = useActiveWorld()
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
        <div className="work-index"><div className="frame work-heading">
          <SectionHeading>Selected work</SectionHeading>
          <nav className="work-links" aria-label="Featured projects">
            {featuredProjects.map(project => <a key={project.id} href={`#work-${project.id}`}>{project.name}</a>)}
          </nav>
        </div>
        </div>
        <div className="project-worlds" ref={worlds}>
          {featuredProjects.map(project => (
            <FeaturedProject key={project.id} project={project} live={activeWorld === `work-${project.id}` && !active} onOpen={() => setActive(project)} />
          ))}
        </div>
      </section>
      <section id="library" className="library section" aria-labelledby="library-title">
        <div className="frame">
        <div className="library-heading"><h2 id="library-title">Project library</h2>
        <div className="library-tools">
          <label className="search-field">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" />
            </svg>
            <span className="sr-only">Search projects by name or technology</span>
            <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search by name or technology" />
          </label>
          <span className="sr-only" role="status">{matches.length} {matches.length === 1 ? 'project' : 'projects'}</span>
        </div>
        </div>
        <div className="archive">
          {matches.map(project => (
            <ProjectCard key={project.id} project={project} onOpen={() => setActive(project)} />
          ))}
          {matches.length === 0 && <div className="empty-results"><p>No projects match “{query}”.</p><button className="text-link" onClick={() => setQuery('')}>Clear search</button></div>}
        </div>
        </div>
      </section>
      {active && <ProjectModal project={active} onClose={() => setActive(null)} />}
    </>
  )
}
