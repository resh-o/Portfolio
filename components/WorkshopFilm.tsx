'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'

const portraitMedia = '(max-width: 44rem)'
const motionMedia = '(prefers-reduced-motion: reduce)'

export default function WorkshopFilm() {
  const video = useRef<HTMLVideoElement>(null)
  const [hasFrame, setHasFrame] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [ended, setEnded] = useState(false)
  const [failed, setFailed] = useState(false)

  const play = useCallback(() => {
    const film = video.current
    if (!film) return
    if (!film.getAttribute('src')) {
      const variant = window.matchMedia(portraitMedia).matches ? '-portrait' : ''
      film.src = `/work/film/workshop${variant}.mp4`
    }
    if (film.ended) film.currentTime = 0
    void film.play().catch(() => {
      // Autoplay can be blocked by the browser. The still and play control remain available.
    })
  }, [])

  useEffect(() => {
    const film = video.current
    if (!film || !('IntersectionObserver' in window)) return
    const motion = window.matchMedia(motionMedia)
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    let attempted = false
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        film.pause()
        return
      }
      if (!attempted && !document.hidden && !motion.matches && !connection?.saveData) {
        attempted = true
        play()
      }
    }, { threshold: .3 })
    observer.observe(film)
    const pauseOnPreference = () => { if (motion.matches) film.pause() }
    const pauseWhenHidden = () => { if (document.hidden) film.pause() }
    motion.addEventListener('change', pauseOnPreference)
    document.addEventListener('visibilitychange', pauseWhenHidden)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', pauseOnPreference)
      document.removeEventListener('visibilitychange', pauseWhenHidden)
    }
  }, [play])

  return <>
    <div className="opening-media" aria-hidden="true">
      <picture>
        <source media={portraitMedia} srcSet="/work/film/workshop-portrait.webp" />
        <Image src="/work/film/workshop.webp" width={1152} height={648} alt="" unoptimized priority />
      </picture>
      <video ref={video} muted playsInline preload="none" tabIndex={-1} data-ready={hasFrame && !failed}
        onPlay={() => { setPlaying(true); setEnded(false) }}
        onPlaying={() => setHasFrame(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); setEnded(true) }}
        onError={() => { setPlaying(false); setFailed(true) }} />
    </div>
    {!failed && <button type="button" className="film-control" onClick={() => {
      if (video.current && !video.current.paused) video.current.pause()
      else play()
    }}>
      <span aria-hidden="true">{playing ? 'Ⅱ' : ended ? '↻' : '▶'}</span>
      {playing ? 'Pause film' : ended ? 'Replay film' : 'Play film'}
    </button>}
  </>
}
