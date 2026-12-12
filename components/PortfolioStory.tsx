import Link from 'next/link'
import Image from 'next/image'
import QuoteStory from './QuoteStory'
import { Arrow } from './Studio'

export default function PortfolioStory() {
  return <>
    <nav className="story-index" aria-label="On this page">
      <div className="frame story-index-inner">
        <a href="#work"><span>01</span> The workshop</a>
        <a href="#other-work"><span>02</span> Other builds</a>
        <a href="#about"><span>03</span> About me</a>
      </div>
    </nav>
    <section id="work" className="portfolio-chapter quote-chapter" aria-labelledby="quote-heading">
      <div className="frame" id="work-tradesman">
        <header className="chapter-header">
          <p className="chapter-label"><span>01</span> Tradesman</p>
          <div>
            <h2 id="quote-heading">From job description<br className="desktop-break" /> to itemised quote.</h2>
            <p>Writing estimates by hand takes time after the physical work is finished. I built Tradesman to turn a few sentences about a job into a quote with local pricing.</p>
          </div>
        </header>
        <QuoteStory />
        <div className="chapter-links">
          <Link href="/projects/tradesman" className="btn primary">Read the Tradesman case study <Arrow /></Link>
          <a href="https://tradesman.to" className="text-link">Visit Tradesman <Arrow /></a>
        </div>
      </div>
    </section>
    <section id="other-work" className="portfolio-chapter systems-chapter" aria-labelledby="systems-heading">
      <div className="frame">
        <header className="chapter-header">
          <p className="chapter-label"><span>02</span> Other builds</p>
          <div>
            <h2 id="systems-heading">From the workshop to orbit.</h2>
            <p>Each project starts with a practical question. How do you monitor a satellite, keep growers informed, or make a trip planner work without a signal?</p>
          </div>
        </header>
        <article id="work-smart-x" className="orbit-feature">
          <div className="orbit-feature-copy">
            <p className="eyebrow">Smart-X · Satellite operations</p>
            <h3>Where is it, and how is it doing?</h3>
            <p>I built the telemetry API and dashboard that bring orbital positions and simulated health readings into one view.</p>
            <Link href="/projects/smart-x#demo" className="btn story-button">Watch the dashboard demo <Arrow /></Link>
            <Link href="/projects/smart-x" className="story-link">Read the case study <Arrow direction="right" /></Link>
          </div>
          <figure className="orbit-feature-screen">
            <Image src="/work/smart-x.webp" alt="The Smart-X dashboard displaying satellites on a globe alongside telemetry panels" width={960} height={566} unoptimized />
            <figcaption>Smart-X dashboard</figcaption>
          </figure>
        </article>
        <div className="systems-grid">
          <article id="work-smart-hydro" className="system-card hydro-card">
            <p className="eyebrow">SmartHydro · Connected hardware</p>
            <h3>One greenhouse. Two ways to monitor it.</h3>
            <p>I helped connect the growing unit to a shared backend for the web dashboard and Android app.</p>
            <ol className="system-flow" aria-label="SmartHydro system flow"><li>ESP32</li><li>Shared API</li><li>Web and Android</li></ol>
            <Link href="/projects/smart-hydro" className="text-link">Explore SmartHydro <Arrow /></Link>
          </article>
          <article id="work-odyssey" className="system-card odyssey-card">
            <p className="eyebrow">Odyssey · Offline Android app</p>
            <h3>What happens when the signal drops?</h3>
            <p>I worked on storing trip changes on the phone and syncing them when travellers reconnect.</p>
            <ol className="system-flow" aria-label="Odyssey sync flow"><li>Edit trip</li><li>Save locally</li><li>Sync when online</li></ol>
            <Link href="/projects/odyssey" className="text-link">Explore Odyssey <Arrow /></Link>
          </article>
        </div>
        <a href="#about" className="story-next text-link">Meet the developer <Arrow direction="down" /></a>
      </div>
    </section>
  </>
}
