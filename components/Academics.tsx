import { academics } from '@/data/academics'

export default function Academics() {
  return <section id="education" className="profile-subsection">
    <h3>Education</h3>
    <div className="education-grid"><div><strong>{academics.university}</strong><p>{academics.degree}</p><p className="mono">{academics.year} · Expected {academics.expectedGraduation}</p></div>
    <div className="credential"><strong>90<span>%</span></strong><p>Academic average across five semesters</p></div>
    <div className="credential"><strong>2<span>×</span></strong><p>University hackathon winner, 2024 and 2025</p></div></div>
  </section>
}
