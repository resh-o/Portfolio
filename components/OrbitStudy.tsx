'use client'

import { useEffect, useState } from 'react'

const planets = [
  { name: 'Mercury', distance: 12, period: 88, size: 6, color: '#ae9a89', phase: 18 },
  { name: 'Venus', distance: 19, period: 225, size: 9, color: '#e4b26c', phase: 114 },
  { name: 'Earth', distance: 26, period: 365, size: 10, color: '#80bfd5', phase: 205 },
  { name: 'Mars', distance: 33, period: 687, size: 8, color: '#e47a59', phase: 300 },
  { name: 'Jupiter', distance: 43, period: 4333, size: 17, color: '#d2a580', phase: 40 },
  { name: 'Saturn', distance: 51, period: 10759, size: 14, color: '#d2b97e', phase: 160 },
  { name: 'Uranus', distance: 59, period: 30688, size: 12, color: '#9bddd7', phase: 232 },
  { name: 'Neptune', distance: 67, period: 60182, size: 12, color: '#7d94e3', phase: 335 },
]

const duration = 3650

export default function OrbitStudy() {
  const [day, setDay] = useState(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (motion.matches) return
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      setDay(current => (current + Math.min(now - last, 50) * .085) % duration)
      last = now
      frame = requestAnimationFrame(tick)
    }
    const stop = () => setPlaying(false)
    frame = requestAnimationFrame(tick)
    motion.addEventListener('change', stop)
    document.addEventListener('visibilitychange', stop)
    return () => {
      cancelAnimationFrame(frame)
      motion.removeEventListener('change', stop)
      document.removeEventListener('visibilitychange', stop)
    }
  }, [playing])

  return (
    <div className="orbit-study">
      <div className="orbit-map" role="img" aria-label="Illustration of the eight planets orbiting the Sun. Planet sizes and distances are compressed.">
        <span className="orbit-sun" />
        {planets.map(planet => {
          const angle = (day / planet.period * 360 + planet.phase) * Math.PI / 180
          return (
            <div key={planet.name}>
              <span className="orbit-ring" style={{ width: `${planet.distance * 1.38}%`, height: `${planet.distance * 1.38}%` }} />
              <span className="orbit-planet" style={{
                left: `${50 + Math.cos(angle) * planet.distance * .69}%`,
                top: `${50 + Math.sin(angle) * planet.distance * .69}%`,
                width: planet.size, height: planet.size, backgroundColor: planet.color,
              }} />
            </div>
          )
        })}
      </div>
      <div className="orbit-controls">
        <button className="btn primary" type="button" aria-pressed={playing} onClick={() => {
          if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setDay(current => (current + 30) % duration)
            return
          }
          setPlaying(!playing)
        }}><span className="orbit-animate">{playing ? 'Pause' : 'Play'}</span><span className="orbit-step">Step 30 days</span></button>
        <label>Elapsed days <input type="range" min={0} max={duration} step={1} value={Math.floor(day)} onChange={event => {
          setPlaying(false)
          setDay(Number(event.target.value))
        }} /></label>
        <output>{Math.floor(day).toLocaleString('en-ZA')}</output>
      </div>
      <ul className="orbit-legend">{planets.map(planet => <li key={planet.name}><span style={{ background: planet.color }} />{planet.name}</li>)}</ul>
    </div>
  )
}
