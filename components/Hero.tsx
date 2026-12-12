import { Arrow } from './Studio'
import ProjectPreview from './ProjectPreview'

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="name-heading">
      <div className="hero-inner frame">
        <div className="hero-copy">
          <p className="eyebrow"><span className="signal" /> Software developer · South Africa</p>
          <h1 id="name-heading"><span>Reshaan</span><span>Govender<span className="hero-period">.</span></span></h1>
          <p className="intro">I build software that connects to the world outside the screen, from a tradesperson’s next quote to the position of a satellite.</p>
          <div className="actions">
            <a className="btn primary" href="#work">Explore my work <Arrow direction="down" /></a>
            <a className="text-link" href="#about">About me <Arrow direction="right" /></a>
          </div>
        </div>
        <ProjectPreview />
      </div>
    </section>
  )
}
