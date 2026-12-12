import { skillGroups } from '@/data/skills'
import { SectionHeading, Tags } from './Studio'

export default function Skills() {
  return <section id="skills" className="frame section">
    <SectionHeading>Toolkit</SectionHeading>
    <div className="skill-list">{skillGroups.map(group => <div key={group.label}><h3>{group.label}</h3><Tags items={group.skills} /></div>)}</div>
  </section>
}
