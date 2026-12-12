import { academics } from '@/data/academics'
import { SectionHeading } from './Studio'

export default function Academics() {
  return <section id="education" className="frame section">
    <SectionHeading>Education</SectionHeading>
    <div className="education-grid"><div><h3>{academics.university}</h3><p>{academics.degree}</p><p className="mono">{academics.year} · Expected {academics.expectedGraduation}</p></div>
    <div className="credential"><strong>90<span>%</span></strong><p>Academic average across five semesters</p></div>
    <div className="credential"><strong>2<span>×</span></strong><p>University hackathon winner, 2024 and 2025</p></div></div>
  </section>
}
