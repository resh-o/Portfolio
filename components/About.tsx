import Academics from './Academics'
import Skills from './Skills'

export default function About() {
  return <section className="about-panel" id="about"><div className="frame section">
    <div className="about-grid">
      <div><p className="chapter-label"><span>03</span> About me</p><h2>Hi, I’m Reshaan.</h2></div>
      <div>
        <p className="statement">I like building things people can put to work.</p>
        <div className="prose"><p>I’m a third-year Computer Science student at Emeris University in Gqeberha. I built <a href="https://tradesman.to" target="_blank" rel="noreferrer">Tradesman</a> around a task that eats into a tradesperson’s evening: turning a job description into an itemised quote.</p>
        <p>My team projects have taken me from greenhouse hardware to satellite telemetry. I’m drawn to the engineering between systems, whether that means keeping a trip planner usable offline or getting a device and two apps to agree on the same data.</p></div>
        <div className="about-exploring">
          <h3>Currently exploring</h3>
          <p>Running language models locally and building small terminal tools.</p>
        </div>
        <Academics />
        <Skills />
      </div>
    </div>
  </div></section>
}
