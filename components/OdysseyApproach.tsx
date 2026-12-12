'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { Arrow } from './Studio'

const lastFrame = 72
const fullRes = { prefix: 'hd', width: 1920, height: 1080, columns: 2 } as const
const preview = { prefix: 'frames', width: 768, height: 432, columns: 4 } as const
type FrameSet = typeof fullRes | typeof preview

function sheetFor(frame: number, set: FrameSet) {
  return Math.floor(frame / set.columns ** 2)
}

type Sheet = { image: HTMLImageElement; ready: boolean }

const beats = [
  { position: 0, name: 'The crossing', detail: 'The harbour lights come into view.' },
  { position: .38, name: 'Approaching the quay', detail: 'The ferry turns toward the waterfront.' },
  { position: .77, name: 'Arriving offline', detail: 'The connection drops. The boarding pass is still on the phone.' },
]

export default function OdysseyApproach() {
  const chapter = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [beat, setBeat] = useState(0)

  useEffect(() => {
    const section = chapter.current
    const viewport = stage.current
    const screen = canvas.current
    const context = screen?.getContext('2d', { alpha: false })
    if (!section || !viewport || !screen || !context) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const highSheets = new Map<number, Sheet>()
    const previewSheets = new Map<number, Sheet>()
    let alive = true
    let pending = 0
    let paintedFrame = -1
    let paintedSet: FrameSet | undefined
    let visibleBeat = 0

    function schedule() {
      if (alive && !pending) pending = requestAnimationFrame(update)
    }

    function loadSheet(index: number, set: FrameSet, cache: Map<number, Sheet>) {
      if (index < 0 || index > sheetFor(lastFrame, set) || cache.has(index)) return
      const image = new window.Image()
      const entry = { image, ready: false }
      cache.set(index, entry)
      image.src = `/work/odyssey/${set.prefix}-${index}.webp`
      void image.decode().then(() => {
        entry.ready = true
        schedule()
      }).catch(() => {
        // Keep the other tier or the poster visible if decoding fails.
      })
    }

    function trim(cache: Map<number, Sheet>, current: number) {
      for (const [index, { image }] of cache) {
        if (Math.abs(index - current) <= 1) continue
        cache.delete(index)
        image.removeAttribute('src')
      }
    }

    function update() {
      pending = 0
      if (!section || !viewport || !screen || !context) return
      if (motion.matches) {
        screen.removeAttribute('data-frame')
        screen.removeAttribute('data-resolution')
        visibleBeat = 0
        setBeat(0)
        paintedFrame = -1
        paintedSet = undefined
        return
      }

      const bounds = section.getBoundingClientRect()
      const top = parseFloat(getComputedStyle(viewport).top) || 0
      if (bounds.top > innerHeight * 1.6 || bounds.bottom < -innerHeight * .6) return
      const distance = Math.max(1, bounds.height - viewport.offsetHeight)
      const progress = Math.min(1, Math.max(0, (top - bounds.top) / distance))
      const nextBeat = progress >= beats[2].position ? 2 : progress >= beats[1].position ? 1 : 0
      if (nextBeat !== visibleBeat) {
        visibleBeat = nextBeat
        setBeat(nextBeat)
      }

      const frame = Math.round(progress * lastFrame)
      const high = sheetFor(frame, fullRes)
      const low = sheetFor(frame, preview)
      trim(highSheets, high)
      trim(previewSheets, low)
      loadSheet(high, fullRes, highSheets)
      loadSheet(high + 1, fullRes, highSheets)
      loadSheet(high - 1, fullRes, highSheets)

      const highImage = highSheets.get(high)
      if (!highImage?.ready) loadSheet(low, preview, previewSheets)
      const set = highImage?.ready ? fullRes : preview
      const entry = highImage?.ready ? highImage : previewSheets.get(low)
      if (!entry?.ready || (frame === paintedFrame && set === paintedSet)) return

      const tile = frame % set.columns ** 2
      context.drawImage(entry.image, (tile % set.columns) * set.width, Math.floor(tile / set.columns) * set.height,
        set.width, set.height, 0, 0, fullRes.width, fullRes.height)
      screen.dataset.frame = String(frame)
      screen.dataset.resolution = String(set.height)
      paintedFrame = frame
      paintedSet = set
    }

    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    motion.addEventListener('change', schedule)
    schedule()
    return () => {
      alive = false
      cancelAnimationFrame(pending)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      motion.removeEventListener('change', schedule)
      for (const { image } of [...highSheets.values(), ...previewSheets.values()]) image.removeAttribute('src')
    }
  }, [])

  return (
    <section id="approach" className="odyssey-scroll" ref={chapter} aria-label="Scroll-controlled harbour approach">
      <div className="odyssey-stage" ref={stage} data-beat={beat}>
        <div className="odyssey-stage-image" aria-hidden="true">
          <Image src="/work/odyssey/poster.webp" width={1920} height={1080} alt="" unoptimized />
          <canvas ref={canvas} width={fullRes.width} height={fullRes.height} />
        </div>
        <div className="odyssey-stage-top odyssey-width">
          <p className="odyssey-label">Odyssey <span aria-hidden="true">/</span> Harbour approach</p>
          <a className="odyssey-skip" href="#arrival">Skip to arrival <Arrow direction="down" /></a>
        </div>
        <div className="odyssey-stage-bottom odyssey-width">
          <div className="odyssey-caption">
            <ol className="odyssey-beats" aria-label="Scene progress">
              {beats.map(({ name }, index) => <li key={name} aria-current={beat === index ? 'step' : undefined}>
                <span aria-hidden="true">{String(index+1).padStart(2, '0')}</span>
                <span className="sr-only">{name}</span>
              </li>)}
            </ol>
            <div className="odyssey-scene-text">
              <h2>{beats[beat].name}</h2>
              <p>{beats[beat].detail}</p>
            </div>
            <p className="odyssey-static-caption">The ferry approaching a lit harbour at night.</p>
          </div>
          {beat === 2 && <aside className="odyssey-ticket" aria-label="Illustrative offline boarding pass">
            <span className="odyssey-label">Odyssey · Example boarding pass</span>
            <strong>Island ferry</strong>
            <span><span aria-hidden="true">●</span> Available offline</span>
          </aside>}
        </div>
      </div>
    </section>
  )
}
