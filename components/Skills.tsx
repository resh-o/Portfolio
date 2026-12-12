import { skillGroups } from '@/data/skills'

export default function Skills() {
  return <section id="skills" className="profile-subsection">
    <h3>Toolkit</h3>
    <div className="skill-list">{skillGroups.map(group => <div key={group.label}><strong>{group.label}</strong><p>{group.skills.join(' · ')}</p></div>)}</div>
  </section>
}
