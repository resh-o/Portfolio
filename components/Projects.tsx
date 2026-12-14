import { projects } from '@/data/projects'
import ProjectCard from './ProjectCard'

export default function Projects() {
  return (
    <section id="library" className="library section" aria-labelledby="library-title">
      <div className="frame">
        <div className="library-heading">
          <h2 id="library-title">All projects</h2>
          <span className="mono">{String(projects.length).padStart(2, '0')} builds</span>
        </div>
        <div className="archive">
          {projects.map(project => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  )
}
