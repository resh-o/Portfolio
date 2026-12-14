import Link from 'next/link'
import { skillGroups } from '@/data/skills'

export default function Skills() {
  return (
    <section id="skills" className="profile-skills" aria-labelledby="skills-title">
      <h3 id="skills-title">Skills in practice</h3>
      <ul className="skill-list">
        {skillGroups.map(({ label, icon: Icon, skills, example, project }) => (
          <li key={label}>
            <h4><Icon size={22} strokeWidth={1.6} aria-hidden />{label}</h4>
            <p>{skills.join(', ')}</p>
            <Link href={`/projects/${project}`}>{example}</Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
