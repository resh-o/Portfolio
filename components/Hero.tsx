import { Arrow } from './Studio'
import KineticStudy from './KineticStudy'

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="name-heading">
      <div className="hero-inner frame">
        <div className="hero-copy">
          <p className="eyebrow"><span className="signal" /> Software developer</p>
          <h1 id="name-heading"><span>Reshaan</span><span>Govender</span></h1>
          <p className="intro">I build quoting tools, hydroponic systems, satellite dashboards, and travel apps that work offline.</p>
          <div className="actions">
            <a className="btn primary" href="#work">Explore my work <Arrow direction="down" /></a>
          </div>
        </div>
        <KineticStudy />
      </div>
    </section>
  )
}
