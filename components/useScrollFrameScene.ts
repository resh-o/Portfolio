'use client'

import { scrollVideo } from './scrollVideo'
import { useEffect, useRef, useState } from 'react'

const settleMs = 44
const fastSettleMs = 28
const frameTolerance = 0.0004

type FrameSet = { prefix: string; extension: string; width: number; height: number; frames: number; columns: number; rows: number }
type Sheet = { image: HTMLImageElement; status: 'pending' | 'ready' | 'failed' }
type Layer = { set: FrameSet; sheets: Map<number, Sheet> }

function frameAt(progress: number, set: FrameSet) {
  return Math.round(progress * (set.frames - 1))
}

function sheetFor(frame: number, set: FrameSet) {
  return Math.floor(frame / (set.columns * set.rows))
}

export type SceneFrames = {
  assetRoot: string
  revision: string
  video?: boolean
  portraitFocus?: (frame: number) => number
  introEnd?: number
  detail: FrameSet
  standard: FrameSet
  wideMotion: FrameSet
  compactMotion: FrameSet
  beatPositions: readonly number[]
}

export function useScrollFrameScene(settings: SceneFrames) {
  const chapter = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [beat, setBeat] = useState(0)

  useEffect(() => {
    const { assetRoot, revision, detail, standard, wideMotion, compactMotion, beatPositions } = settings
    const section = chapter.current
    const viewport = stage.current
    const screen = canvas.current
    const context = screen?.getContext('2d', { alpha: false })
    if (!section || !viewport || !screen || !context) return

    const introTitle = settings.introEnd ? viewport.querySelector('h1') : null
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const connection = navigator as Navigator & { connection?: { saveData?: boolean } }
    const makeLayer = (set: FrameSet): Layer => ({ set, sheets: new Map() })
    const saveData = connection.connection?.saveData
    const primary = makeLayer(saveData ? compactMotion : detail)
    const compatible = makeLayer(standard)
    const compact = saveData || window.matchMedia('(max-width: 44rem)').matches
    const motionBank = saveData ? primary : makeLayer(compact ? compactMotion : wideMotion)
    const layers = [primary, compatible, motionBank]

    let active = true
    let pending = 0
    let clock = 0
    let target = 0
    let progress: number | undefined
    let direction = 1
    let paintedFrame = -1
    let paintedLayer: Layer | undefined
    let presented = 0
    let visibleBeat = 0

    function schedule() {
      if (active && !pending) pending = requestAnimationFrame(update)
    }

    const video = settings.video && !saveData ? scrollVideo(assetRoot, revision, detail.frames, schedule) : undefined
    let usingVideo = false

    function loadSheet(layer: Layer, index: number, priority: 'high' | 'low') {
      const { set, sheets } = layer
      if (index < 0 || index > sheetFor(set.frames - 1, set)) return
      const existing = sheets.get(index)
      if (existing) {
        if (priority === 'high') existing.image.fetchPriority = priority
        return
      }
      const image = new window.Image()
      const entry: Sheet = { image, status: 'pending' }
      sheets.set(index, entry)
      image.fetchPriority = priority
      image.src = `${assetRoot}/${set.prefix}-${index}.${set.extension}?v=${revision}`
      void image.decode().then(() => {
        if (sheets.get(index) !== entry) return
        entry.status = 'ready'
        schedule()
      }).catch(() => {
        if (sheets.get(index) !== entry) return
        entry.status = 'failed'
        schedule()
      })
    }

    function keep(layer: Layer, indices: number[]) {
      for (const [index, { image }] of layer.sheets) {
        if (indices.includes(index)) continue
        layer.sheets.delete(index)
        image.removeAttribute('src')
      }
    }

    function paint(layer: Layer, frame: number) {
      if (!context || !screen) return false
      const { set, sheets } = layer
      if (frame < 0 || frame >= set.frames) return false
      const entry = sheets.get(sheetFor(frame, set))
      const native = usingVideo && layer === primary ? video?.get(frame) : undefined
      if (!native && entry?.status !== 'ready') return false
      const position = frame / (set.frames - 1)

      // A newly decoded frame must follow the current scroll direction.
      const settled = progress === target && layer === primary && frame === frameAt(target, set)
      if (!settled && paintedLayer && (position - presented) * direction < -frameTolerance) return false
      if (frame === paintedFrame && layer === paintedLayer) return true

      if (native) {
        context.drawImage(native, 0, 0, screen.width, screen.height)
      } else if (entry) {
        const tile = frame % (set.columns * set.rows)
        context.drawImage(entry.image, (tile % set.columns) * set.width,
          Math.floor(tile / set.columns) * set.height, set.width, set.height,
          0, 0, screen.width, screen.height)
      }
      const detailFrame = frameAt(position, detail)
      if (settings.portraitFocus) {
        screen.style.setProperty('--portrait-focus', settings.portraitFocus(detailFrame) + '%')
      }
      screen.dataset.frame = String(detailFrame)
      screen.dataset.resolution = String(set.height)
      screen.dataset.source = native ? 'video' : set.prefix
      paintedFrame = frame
      paintedLayer = layer
      presented = position

      const nextBeat = beatPositions.reduce((current, start, index) => position >= start ? index : current, 0)
      if (nextBeat !== visibleBeat) {
        visibleBeat = nextBeat
        setBeat(nextBeat)
      }
      return true
    }

    function update(now: number) {
      pending = 0
      if (!section || !viewport || !screen) return
      if (motion.matches) {
        screen.removeAttribute('data-frame')
        screen.removeAttribute('data-resolution')
        screen.removeAttribute('data-source')
        viewport.style.removeProperty('--intro-opacity')
        viewport.style.removeProperty('--scene-opacity')
        // The static title scrolls offscreen instead of fading.
        if (introTitle) viewport.dataset.intro = introTitle.getBoundingClientRect().bottom > 0 ? 'active' : 'past'
        video?.clear()
        for (const layer of layers) keep(layer, [])
        if (visibleBeat !== 0) setBeat(0)
        visibleBeat = 0
        progress = undefined
        paintedFrame = -1
        paintedLayer = undefined
        presented = 0
        return
      }

      const bounds = section.getBoundingClientRect()
      const top = parseFloat(getComputedStyle(viewport).top) || 0
      const distance = Math.max(1, bounds.height - viewport.offsetHeight)
      const rawTarget = Math.min(1, Math.max(0, (top - bounds.top) / distance))
      const introEnd = settings.introEnd ?? 0
      if (introEnd > 0) {
        const introAlpha = Math.max(0, Math.min(1, 1 - rawTarget / (introEnd * 0.55)))
        const sceneAlpha = Math.max(0, Math.min(1, (rawTarget - introEnd * 0.45) / (introEnd * 0.55)))
        viewport.style.setProperty('--intro-opacity', introAlpha.toFixed(3))
        viewport.style.setProperty('--scene-opacity', sceneAlpha.toFixed(3))
        viewport.dataset.intro = introAlpha > 0 ? 'active' : 'done'
      }

      if (bounds.top > innerHeight * 1.6 || bounds.bottom < -innerHeight * .6) {
        video?.clear()
        keep(primary, [])
        keep(compatible, [])
        if (bounds.top > innerHeight * 2 || bounds.bottom < -innerHeight) keep(motionBank, [])
        progress = undefined
        return
      }

      // The first camera move and the intro fade share the same scroll travel.
      const previous = progress ?? target
      target = rawTarget
      const elapsed = Math.min(50, now - (clock || now - 16))
      clock = now
      if (progress === undefined || target === 0 || target === 1) {
        progress = target
      } else {
        const delta = target - progress
        const settle = Math.abs(delta) > 0.025 ? fastSettleMs : settleMs
        progress += delta * (1 - Math.exp(-elapsed / settle))
        if (Math.abs(target - progress) < frameTolerance) progress = target
      }
      if (progress !== previous) direction = progress > previous ? 1 : -1
      if (progress !== target) schedule()

      const currentFrame = frameAt(progress, primary.set)
      const current = sheetFor(currentFrame, primary.set)
      const destination = sheetFor(frameAt(target, primary.set), primary.set)
      const near = [current, destination === current ? current - direction : destination, current + direction]
      usingVideo = video?.prepare(currentFrame, frameAt(target, detail), direction) ?? false
      if (!usingVideo) {
        if (settings.video && !saveData) near.push(current + direction * 2, current + direction * 3)
        keep(primary, near)
        loadSheet(primary, current, 'high')
        for (const index of near.slice(1)) loadSheet(primary, index, 'low')
      }

      if (!saveData) {
        const lastBankSheet = sheetFor(motionBank.set.frames - 1, motionBank.set)
        // Long chapters have larger banks. Leave bandwidth for the current
        // detail group, even when the viewer opens the page midway through.
        if (settings.video) {
          const visible = sheetFor(frameAt(progress, motionBank.set), motionBank.set)
          loadSheet(motionBank, visible, 'high')
          let busy = 0
          for (const entry of motionBank.sheets.values()) {
            if (entry.status === 'pending') busy++
          }
          for (let step = 1; step <= lastBankSheet && busy < 2; step++) {
            const index = (visible + direction * step + lastBankSheet + 1) % (lastBankSheet + 1)
            if (motionBank.sheets.has(index)) continue
            loadSheet(motionBank, index, 'low')
            busy++
          }
        } else {
          for (let index = 0; index <= lastBankSheet; index++) loadSheet(motionBank, index, 'low')
        }
      }

      if (paint(primary, currentFrame)) return

      // Use the compatible sequence if the browser cannot decode a detail sheet.
      if (primary.set === detail && primary.sheets.get(current)?.status === 'failed') {
        const frame = frameAt(progress, standard)
        const sheet = sheetFor(frame, standard)
        keep(compatible, [sheet, sheet + direction])
        loadSheet(compatible, sheet, 'high')
        loadSheet(compatible, sheet + direction, 'low')
        if (paint(compatible, frame)) return
      } else {
        keep(compatible, [])
      }

      const bankPosition = progress * (motionBank.set.frames - 1)
      const bankFrame = direction > 0 ? Math.floor(bankPosition) : Math.ceil(bankPosition)
      // A nearby detail frame is a better match than the coarser motion bank.
      const bankDistance = Math.abs(progress - bankFrame / (motionBank.set.frames - 1))
      for (let offset = 1; offset <= 2; offset++) {
        const frame = currentFrame - offset * direction
        if (Math.abs(progress - frame / (primary.set.frames - 1)) > bankDistance) break
        if (paint(primary, frame)) return
      }
      loadSheet(motionBank, sheetFor(bankFrame, motionBank.set), 'high')
      paint(motionBank, bankFrame)
    }

    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    motion.addEventListener('change', schedule)
    schedule()
    return () => {
      active = false
      cancelAnimationFrame(pending)
      video?.clear()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      motion.removeEventListener('change', schedule)
      for (const layer of layers) keep(layer, [])
    }
  }, [settings])

  return { chapter, stage, canvas, beat }
}
