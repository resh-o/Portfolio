import Image from 'next/image'
import { SectionHeading } from './Studio'

export default function About() {
  return <section className="about-panel" id="about"><div className="frame section">
    <SectionHeading>About me</SectionHeading>
    <div className="about-grid">
      <div>
        <p className="statement">I like software that earns a place in someone’s workday.</p>
        <div className="prose"><p>I’m a third-year Computer Science student at Emeris University in Gqeberha. I built <a href="https://tradesman.to" target="_blank" rel="noreferrer">Tradesman</a> around a task that eats into a tradesperson’s evening: turning a job description into an itemised quote.</p>
        <p>Alongside my degree, I experiment with local language models, build tools for the terminal, and work on keeping the code simple enough to change.</p></div>
      </div>
      <div className="about-art" aria-hidden="true">
        <Image src="/work/copper-knot.webp" width={1000} height={920} unoptimized alt="" />
      </div>
    </div>
  </div></section>
}
