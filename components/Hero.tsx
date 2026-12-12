import { Arrow } from './Studio'
import WorkshopFilm from './WorkshopFilm'

export default function Hero() {
  return (
    <section className="opening" aria-labelledby="name-heading">
      <WorkshopFilm />
      <div className="opening-inner frame">
        <div className="opening-copy">
          <p className="opening-byline">Reshaan Govender <span aria-hidden="true">/</span> Software developer</p>
          <h1 id="name-heading">The job’s done.<br /><em>The quote isn’t.</em></h1>
          <p>I build software around moments like this. Start in a South African workshop, where a day’s work still has to become a quote.</p>
          <div className="opening-actions">
            <a className="btn story-button" href="#work">Follow the quote <Arrow direction="down" /></a>
            <a className="story-link" href="#library">Browse projects <Arrow direction="right" /></a>
          </div>
        </div>
      </div>
    </section>
  )
}
