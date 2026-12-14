'use client'

import { chapterAnchor } from '@/data/sceneChapters'
import ProjectStrip from './ProjectStrip'
import ScrollMotionScene from './ScrollMotionScene'
import type { SceneFrames } from './useScrollFrameScene'

const beats = [
  { position: 0, name: 'Quoting a kitchen job', detail: 'An electrician gets a request for a quote. Tradesman can price the job from a single sentence.' },
  { position: 50 / 240, name: 'The customer’s request', detail: '“How much would it cost to wire up the oven and the extractor?”' },
  { position: 102 / 240, name: 'What goes into the job?', detail: 'Tradesman breaks the work down into materials and labour, from cable and breakers to time on site.' },
  { position: 159 / 240, name: 'Pricing each line', detail: 'Tradesman applies local South African rates so the electrician can check each cost.' },
  { position: 209 / 240, name: 'A quote in under 30 seconds', detail: 'The electrician can review the itemised quote and email it straight to the customer.' },
]

const wideMotion = { prefix: 'motion', extension: 'webp', width: 1920, height: 1080, frames: 41, columns: 2, rows: 2 }
const settings: SceneFrames = {
  assetRoot: '/work/tradesman',
  video: true,
  introEnd: 0.1,
  revision: 'cottage-1',
  detail: { prefix: 'hq', extension: 'avif', width: 2560, height: 1440, frames: 241, columns: 1, rows: 2 },
  wideMotion,
  compactMotion: { ...wideMotion, prefix: 'motion-compact', width: 1440, height: 810 },
  standard: wideMotion,
  beatPositions: beats.map(beat => beat.position),
}

export default function TradesmanHouse({ priority }: { priority?: boolean }) {
  return (
    <ScrollMotionScene
      priority={priority}
      intro={
        <>
          <div className="motion-intro-inner">
            <h1>Reshaan Govender</h1>
            <p>
              Software developer and Computer Science graduate in South Africa.<br className="intro-break" />{' '}
              I build web and mobile apps, AI tools and connected devices.
            </p>
          </div>
          <a className="scroll-invite" href={`#${chapterAnchor('tradesman')}`}>
            <span aria-hidden="true" />
            Scroll to explore
          </a>
          <ProjectStrip />
        </>
      }
      project="Tradesman"
      staticCaption="Tradesman turns an electrician’s job description into an itemised quote using South African prices."
      beats={beats}
      settings={settings}
    />
  )
}
