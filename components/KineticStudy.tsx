'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { createSculptureRenderer, startingAngle } from './sculpture'

export default function KineticStudy() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const [playing, setPlaying] = useState(false)
  const controls = useRef<{ play: () => void; turn: (amount: number) => void } | null>(null)

  useEffect(() => {
    const element = canvas.current
    if (!element) return
    const renderer = createSculptureRenderer(element)
    if (!renderer) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = true
    let rotating = !motion.matches
    let pointer: number | null = null
    let lastX = 0, lastY = 0
    let frame = 0, lastTime = 0
    let { yaw, pitch } = startingAngle

    const draw = () => renderer.draw(yaw, pitch)
    const tick = (time: number) => {
      frame = 0
      if (!visible || document.hidden || !rotating || pointer !== null) return
      // Limit idle rotation to 30 fps. Dragging draws directly from input.
      if (!lastTime || time - lastTime >= 32) {
        if (lastTime) yaw += Math.min(time - lastTime, 64) * .00016
        lastTime = time
        draw()
      }
      frame = requestAnimationFrame(tick)
    }
    const reconcile = () => {
      cancelAnimationFrame(frame)
      lastTime = 0
      if (visible && !document.hidden) {
        draw()
        if (rotating && pointer === null) frame = requestAnimationFrame(tick)
      }
    }
    const setRotation = (value: boolean) => {
      rotating = value
      setPlaying(value)
      reconcile()
    }
    controls.current = {
      play: () => setRotation(!rotating),
      turn: (amount: number) => { yaw += amount; setRotation(false) },
    }
    const down = (event: PointerEvent) => {
      if (pointer !== null || event.button !== 0) return
      pointer = event.pointerId
      lastX = event.clientX
      lastY = event.clientY
      element.setPointerCapture(pointer)
      element.dataset.dragging = 'true'
      reconcile()
    }
    const move = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return
      yaw += (event.clientX - lastX) * .009
      pitch = Math.max(-1.3, Math.min(1.3, pitch + (event.clientY - lastY) * .006))
      lastX = event.clientX
      lastY = event.clientY
      draw()
    }
    const up = () => {
      pointer = null
      delete element.dataset.dragging
      reconcile()
    }
    const preference = () => setRotation(!motion.matches)
    const lost = () => {
      cancelAnimationFrame(frame)
      rotating = false
      setReady(false)
      setPlaying(false)
    }
    const size = new ResizeObserver(reconcile)
    const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; reconcile() })
    size.observe(element)
    visibility.observe(element)
    motion.addEventListener('change', preference)
    document.addEventListener('visibilitychange', reconcile)
    element.addEventListener('pointerdown', down)
    element.addEventListener('pointermove', move)
    element.addEventListener('lostpointercapture', up)
    element.addEventListener('webglcontextlost', lost)
    draw()
    setReady(true)
    setRotation(rotating)
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      visibility.disconnect()
      motion.removeEventListener('change', preference)
      document.removeEventListener('visibilitychange', reconcile)
      element.removeEventListener('pointerdown', down)
      element.removeEventListener('pointermove', move)
      element.removeEventListener('lostpointercapture', up)
      element.removeEventListener('webglcontextlost', lost)
      renderer.dispose()
    }
  }, [])

  return (
    <figure className="kinetic-study">
      <div className="sculpture-bed" data-ready={ready}>
        <div className="orbit-guide" aria-hidden="true" />
        <div className="orbit-crosshair" aria-hidden="true" />
        <Image className="sculpture-poster" src="/work/vane-study.webp" width={990} height={855} priority unoptimized alt="A twisting ring of polished metal fins reflecting silver and bronze light" />
        <canvas ref={canvas} className="sculpture-canvas" data-ready={ready} aria-hidden="true" />
      </div>
      <figcaption className="sculpture-caption">
        <span><i /> {ready ? 'Drag to rotate' : 'Kinetic sculpture'}</span>
        {ready && <div className="sculpture-controls">
          <button type="button" aria-label="Rotate sculpture left" onClick={() => controls.current?.turn(-.28)}>←</button>
          <button type="button" onClick={() => controls.current?.play()} aria-label={playing ? 'Pause sculpture rotation' : 'Play sculpture rotation'}>{playing ? 'Pause' : 'Play'}</button>
          <button type="button" aria-label="Rotate sculpture right" onClick={() => controls.current?.turn(.28)}>→</button>
        </div>}
      </figcaption>
    </figure>
  )
}
