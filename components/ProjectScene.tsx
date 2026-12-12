'use client'

import Image from 'next/image'
import { useEffect, useRef } from 'react'

const portraitQuery = '(max-aspect-ratio: 4/5)'

const scenes = {
  tradesman: 'Afternoon light falls across a woodworking bench with a cast-iron vise, drill and job sketch.',
  'smart-hydro': 'A lit greenhouse with three rows of leafy hydroponic plants.',
  'smart-x': 'Satellites and orbital tracks above the blue curve of a planet.',
  odyssey: 'A sailboat following a marked route between terraced islands.',
}

export default function ProjectScene({ id }: { id: string }) {
  const stage = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const description = Object.prototype.hasOwnProperty.call(scenes, id) ? scenes[id as keyof typeof scenes] : undefined
  const base = `/work/scenes/${id}`
  const portraitPoster = `${base}-portrait.webp`

  useEffect(() => {
    const element = video.current
    const figure = stage.current
    if (!element || !figure || !('IntersectionObserver' in window)) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const portrait = window.matchMedia(portraitQuery)
    let visible = false
    let frame = 0
    let activeMovie: string | undefined

    const resetFraming = () => {
      figure.style.removeProperty('--scene-shift')
      figure.style.removeProperty('--scene-scale')
    }
    const updateFraming = () => {
      frame = 0
      if (!visible || motion.matches || document.hidden) return
      const { top, height } = figure.getBoundingClientRect()
      const viewport = window.innerHeight
      const progress = Math.max(0, Math.min(1, (viewport - top) / (viewport + height)))
      figure.style.setProperty('--scene-shift', `${(progress - .5) * 2.8}%`)
      figure.style.setProperty('--scene-scale', (1.035 + progress * .04).toFixed(4))
    }
    const scheduleFraming = () => {
      if (visible && !motion.matches && !frame) frame = requestAnimationFrame(updateFraming)
    }
    const showVideo = () => { element.dataset.ready = 'true' }
    const showPoster = () => { delete element.dataset.ready }
    const reconcile = () => {
      if (motion.matches) {
        element.pause()
        showPoster()
        resetFraming()
        if (activeMovie) {
          activeMovie = undefined
          element.removeAttribute('src')
          element.load()
        }
        return
      }
      if (!visible || document.hidden) {
        element.pause()
        return
      }
      const movie = `${base}${portrait.matches ? '-portrait' : ''}.mp4`
      const sourceChanged = movie !== activeMovie
      if (sourceChanged) {
        showPoster()
        activeMovie = movie
        element.src = movie
      }
      if (sourceChanged || (element.paused && !element.ended)) void element.play().catch(() => {})
      scheduleFraming()
    }
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .12
      reconcile()
    }, { threshold: [.12] })

    visibility.observe(figure)
    window.addEventListener('scroll', scheduleFraming, { passive: true })
    window.addEventListener('resize', scheduleFraming)
    document.addEventListener('visibilitychange', reconcile)
    motion.addEventListener('change', reconcile)
    portrait.addEventListener('change', reconcile)
    element.addEventListener('loadeddata', showVideo)
    element.addEventListener('ended', showPoster)
    element.addEventListener('error', showPoster)
    return () => {
      cancelAnimationFrame(frame)
      visibility.disconnect()
      window.removeEventListener('scroll', scheduleFraming)
      window.removeEventListener('resize', scheduleFraming)
      document.removeEventListener('visibilitychange', reconcile)
      motion.removeEventListener('change', reconcile)
      portrait.removeEventListener('change', reconcile)
      element.removeEventListener('loadeddata', showVideo)
      element.removeEventListener('ended', showPoster)
      element.removeEventListener('error', showPoster)
      element.pause()
      showPoster()
      resetFraming()
    }
  }, [base])

  return description ? (
    <figure ref={stage} className="scene-stage" role="img" aria-label={description}>
      <picture>
        <source media={portraitQuery} srcSet={portraitPoster} />
        <Image src={`${base}.webp`} width={1280} height={720} alt="" unoptimized />
      </picture>
      <video ref={video} preload="metadata" muted playsInline aria-hidden="true" />
    </figure>
  ) : null
}
