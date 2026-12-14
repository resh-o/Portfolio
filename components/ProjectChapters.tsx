import Link from 'next/link'
import { chapterAnchor, sceneChapters } from '@/data/sceneChapters'
import TradesmanHouse from './TradesmanHouse'
import SmartHydroLoop from './SmartHydroLoop'
import SmartXOrbit from './SmartXOrbit'
import OdysseyApproach from './OdysseyApproach'

const scenes = {
  tradesman: TradesmanHouse,
  'smart-hydro': SmartHydroLoop,
  'smart-x': SmartXOrbit,
  odyssey: OdysseyApproach,
}

export default function ProjectChapters() {
  return (
    <section id="work" className="project-chapters" aria-label="Featured projects">
      {sceneChapters.map(({ id, name, theme, meta, headline, summary, stack, liveUrl, liveLabel }, index) => {
        const Scene = scenes[id]
        const number = String(index + 1).padStart(2, '0')
        return (
          <article key={id} id={chapterAnchor(id)} className={`project-chapter motion-study ${theme}`}>
            <Scene priority={index === 0} />
            <div className="chapter-card">
              <div className="frame chapter-card-grid">
                <div className="chapter-card-title">
                  <p className="motion-label">{number} · {meta}</p>
                  <h3>{name}</h3>
                  <p className="chapter-card-stack">{stack.join(' · ')}</p>
                </div>
                <div className="chapter-card-body">
                  <p className="chapter-card-headline">{headline}</p>
                  <p className="chapter-card-summary">{summary}</p>
                  <div className="chapter-card-actions">
                    <Link className="chapter-btn" href={`/projects/${id}`}>Case study</Link>
                    {liveUrl && (
                      <a className="chapter-link" href={liveUrl} target="_blank" rel="noreferrer">
                        Visit {liveLabel ?? 'live site'}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </article>
        )
      })}
    </section>
  )
}
