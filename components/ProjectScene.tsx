'use client'

import dynamic from 'next/dynamic'
import Image from 'next/image'
import { Component, useRef, type ReactNode } from 'react'
import type { SceneId } from './worldGeometry'

const LiveWorld = dynamic(() => import('./LiveWorld'), { ssr: false })
const scenes: Record<SceneId, string> = {
  tradesman: 'A drill, tape and clipboard on a workshop bench.',
  'smart-hydro': 'Rows of hydroponic plants in a lit greenhouse.',
  'smart-x': 'Satellites and orbital tracks above the blue curve of Earth.',
  odyssey: 'A sailboat following a marked route between Aegean islands.',
}

class SceneFallback extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? null : this.props.children }
}

export default function ProjectScene({ id, live }: { id: string; live: boolean }) {
  const stage = useRef<HTMLElement>(null)
  if (!Object.prototype.hasOwnProperty.call(scenes, id)) return null
  const scene = id as SceneId
  const base = `/work/scenes/${scene}`

  return (
    <figure ref={stage} className="scene-stage" role="img" aria-label={scenes[scene]}>
      <picture>
        <source media="(max-width: 760px), (max-aspect-ratio: 4/5)" srcSet={`${base}-portrait.webp`} />
        <Image src={`${base}.webp`} width={1280} height={720} alt="" unoptimized />
      </picture>
      {live && <SceneFallback><LiveWorld id={scene} stage={stage} /></SceneFallback>}
    </figure>
  )
}
