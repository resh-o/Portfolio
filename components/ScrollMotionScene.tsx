'use client'

import type { ReactNode } from 'react'
import Image from 'next/image'
import { useScrollFrameScene, type SceneFrames } from './useScrollFrameScene'

type Beat = { position: number; name: string; detail: string }

const detail = { prefix: 'hq', extension: 'avif', width: 2560, height: 1440, frames: 145, columns: 1, rows: 2 }
// The lightweight WebP sequences sample every fourth native render, including both endpoints.
const wideMotion = { prefix: 'motion', extension: 'webp', width: 1920, height: 1080, frames: (detail.frames - 1) / 4 + 1, columns: 2, rows: 2 }
const compactMotion = { ...wideMotion, prefix: 'motion-compact', width: 1440, height: 810 }

export function nativeMotionSettings(
  assetRoot: string,
  revision: string,
  beats: readonly Beat[],
  focusPoints: readonly [number, number][],
): SceneFrames {
  // Tie the portrait crop to the frame actually displayed, even on a fast swipe.
  function portraitFocus(frame: number) {
    const next = focusPoints.findIndex(([at]) => at >= frame)
    if (next === 0) return focusPoints[0][1]
    if (next < 0) return focusPoints[focusPoints.length - 1][1]
    const [start, left] = focusPoints[next - 1]
    const [end, right] = focusPoints[next]
    const t = (frame - start) / (end - start)
    return left + (right - left) * t * t * (3 - 2 * t)
  }

  return {
    assetRoot,
    revision,
    detail,
    beatPositions: beats.map(beat => beat.position),
    video: true,
    portraitFocus,
    wideMotion,
    standard: wideMotion,
    compactMotion,
  }
}

type Props = {
  priority?: boolean
  intro?: ReactNode
  project: string
  staticCaption: string
  beats: readonly Beat[]
  settings: SceneFrames
}

export default function ScrollMotionScene({ project, staticCaption, beats, settings, priority, intro }: Props) {
  const { chapter, stage, canvas, beat } = useScrollFrameScene(settings)
  const { width, height } = settings.detail

  return (
    <div className="motion-scroll" ref={chapter as React.RefObject<HTMLDivElement>} role="region" aria-label={project}>
      <div className="motion-stage" ref={stage} data-beat={beat} data-intro={intro ? 'active' : undefined}>
        <div className="motion-stage-image" aria-hidden="true">
          <Image src={`${settings.assetRoot}/poster-hq.webp?v=${settings.revision}`} width={width} height={height} alt="" priority={priority} unoptimized />
          <canvas ref={canvas} width={width} height={height} />
        </div>
        {intro && <div className="motion-intro">{intro}</div>}
        <div className="motion-stage-bottom motion-width">
          <div className="motion-caption">
            <div className="motion-byline">
              <span className="motion-label">{project}</span>
              <ol className="motion-beats" aria-label="Scene progress">
                {beats.map(({ name }, index) => (
                  <li key={name} aria-current={beat === index ? 'step' : undefined}>
                    <span className="sr-only">{name}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="motion-scene-text" key={beat}>
              <h2>{beats[beat].name}</h2>
              <p>{beats[beat].detail}</p>
            </div>
            <p className="motion-static-caption">{staticCaption}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
