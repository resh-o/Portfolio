import { academics } from '@/data/academics'

export default function Academics() {
  return (
    <section id="education" className="education-grid" aria-labelledby="education-title">
      <div className="degree">
        <h3 className="chapter-label" id="education-title">Education</h3>
        <p className="degree-name">{academics.degree}</p>
        <p>{academics.specialisation}</p>
        <p>{academics.university} · Class of {academics.graduationYear}</p>
      </div>
      <div className="credential">
        <strong>{academics.average}<span>%</span></strong>
        <p>Academic average</p>
        <small>Across {academics.semesters} semesters</small>
      </div>
      <div className="credential">
        <strong>{academics.hackathonWins.length}<span>×</span></strong>
        <p>University hackathon winner</p>
        <small>{academics.hackathonWins.join(' and ')}</small>
      </div>
    </section>
  )
}
