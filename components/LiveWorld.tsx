'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { MathUtils, type Mesh, type PerspectiveCamera } from 'three'
import { makeLiveDiorama, type SceneId } from './worldGeometry'
import { buildWorldMesh, finishes } from './worldMaterials'
import OrbitalEnvironment from './OrbitalEnvironment'
import WorkshopTablet from './WorkshopTablet'

type Point = [number, number, number]
type Shot = {
  eye: Point
  target: Point
  lens: number
  key: Point
  keyColor: string
  fill: string
  background: string
  rightAligned: boolean
}

const shots: Record<SceneId, Shot> = {
  tradesman: { eye: [4.9, 2.65, 9.8], target: [.05, -.15, -.25], lens: .28, key: [-4, 6, 3], keyColor: '#ffddaf', fill: '#928782', background: '#3d3026', rightAligned: false },
  'smart-hydro': { eye: [5.8, 3.9, 10.9], target: [0, .03, -.21], lens: .299, key: [-4, 6, 5], keyColor: '#d7fff2', fill: '#cdb7ff', background: '#214e59', rightAligned: true },
  'smart-x': { eye: [1.5, 1.8, 11.5], target: [0, -.68, -1.17], lens: .283, key: [-4, 4, 6], keyColor: '#fcf0db', fill: '#7898ff', background: '#0d1230', rightAligned: false },
  odyssey: { eye: [3.65, 7.4, 10.8], target: [0, -.09, -.54], lens: .272, key: [-4, 7, 4], keyColor: '#ffdfae', fill: '#91e4fa', background: '#288f9f', rightAligned: true },
}

function scrollProgress(element: HTMLElement | null) {
  if (!element) return .5
  const { top, height } = element.getBoundingClientRect()
  return MathUtils.clamp((window.innerHeight - top) / (window.innerHeight + height), 0, 1)
}

function World({ id, stage, onReady, onLost }: {
  id: SceneId
  stage: RefObject<HTMLElement>
  onReady: () => void
  onLost: () => void
}) {
  const { invalidate, gl, size } = useThree()
  const progress = useRef<number>()
  const painted = useRef(false)
  const readyFrame = useRef(0)
  const foreground = useRef<Mesh>(null)
  const earth = useRef<Mesh>(null)
  const clouds = useRef<Mesh>(null)
  const marker = useRef<Mesh>(null)
  const shot = shots[id]
  const portrait = size.width <= 760 || size.width / size.height <= .8
  const geometry = useMemo(() => {
    const { scenery, moving } = makeLiveDiorama(id)
    return { scenery: buildWorldMesh(scenery), moving: moving.length ? buildWorldMesh(moving) : null }
  }, [id])

  useEffect(() => () => {
    geometry.scenery.dispose()
    geometry.moving?.dispose()
  }, [geometry])

  useEffect(() => {
    const canvas = gl.domElement
    const schedule = () => {
      if (!document.hidden) invalidate()
    }
    const lost = (event: Event) => {
      event.preventDefault()
      onLost()
    }
    canvas.addEventListener('webglcontextlost', lost)
    window.addEventListener('scroll', schedule, { passive: true })
    document.addEventListener('visibilitychange', schedule)
    return () => {
      cancelAnimationFrame(readyFrame.current)
      canvas.removeEventListener('webglcontextlost', lost)
      window.removeEventListener('scroll', schedule)
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [gl, invalidate, onLost])

  useFrame(({ camera }, delta) => {
    const target = scrollProgress(stage.current)
    const eased = MathUtils.damp(progress.current ?? target, target, 15, Math.min(delta, .08))
    progress.current = Math.abs(eased - target) < .001 ? target : eased
    const rawProgress = progress.current
    // The active canvas covers the middle of the section’s viewport travel.
    const p = MathUtils.smoothstep(rawProgress, .24, .76)
    const entrance = MathUtils.smoothstep(p, 0, .35)
    const exit = MathUtils.smoothstep(p, .68, 1)
    const travel = (entrance * .7 + p * .25 + exit * .05 - .52) * (portrait ? .48 : 1)
    const view = camera as PerspectiveCamera
    view.position.set(shot.eye[0] + travel * 1.15, shot.eye[1] - travel * .43, shot.eye[2] - travel * 1.02)
    const focus = id === 'tradesman' ? (p - .5) * .30 : 0
    view.lookAt(shot.target[0] + travel * .18 + focus, shot.target[1] - focus * .18, shot.target[2])
    const portraitLens = id === 'tradesman' || id === 'smart-x' ? 1.65 : 1.46
    view.fov = MathUtils.radToDeg(2 * Math.atan(shot.lens * (portrait ? portraitLens : 1.12)))
    const shiftX = portrait ? (id === 'tradesman' ? -.14 : 0) : shot.rightAligned ? .30 : -.35
    view.setViewOffset(size.width, size.height, size.width * shiftX / 2, size.height * (portrait ? .30 : .10) / 2, size.width, size.height)

    if (foreground.current) {
      if (id === 'tradesman') {
        foreground.current.scale.set(.86 + p * .14, 1, .86 + p * .14)
        foreground.current.position.set(.62 * (1 - foreground.current.scale.x), 0, -1.32 * (1 - foreground.current.scale.z))
      } else if (id === 'smart-hydro') {
        foreground.current.rotation.z = Math.sin(p * Math.PI * 2) * .018
      } else {
        const offset = p - .5
        foreground.current.position.set(offset * .44, 0, offset * .17)
        foreground.current.scale.z = 1 + offset * .018
      }
    }
    if (earth.current && clouds.current && marker.current) {
      earth.current.rotation.y = p * .20
      clouds.current.rotation.y = p * .29
      const angle = .10 + p * .56
      marker.current.position.set(4.5 * Math.cos(angle), -.95 + 4.5 * Math.sin(angle) * Math.sin(.68), -1 + 4.5 * Math.sin(angle) * Math.cos(.68))
    }

    if (!painted.current) {
      painted.current = true
      readyFrame.current = requestAnimationFrame(onReady)
    }
    if (rawProgress !== target && !document.hidden) invalidate()
  })

  return <>
    <color attach="background" args={[shot.background]} />
    <hemisphereLight args={['#fffaf0', shot.fill, id === 'smart-x' ? .65 : .98]} />
    {id === 'tradesman' && <pointLight position={[2.55, 1.66, -1.55]} color="#ffcd83" intensity={11} distance={6} decay={2} />}
    {id === 'smart-hydro' && <pointLight position={[-1.5, 1.86, .50]} color="#d6ffdd" intensity={6.5} distance={5} decay={2} />}
    <directionalLight position={[2, 4, -5]} color={shot.fill} intensity={id === 'smart-x' ? 1.4 : .65} />
    <directionalLight position={shot.key} color={shot.keyColor} intensity={id === 'smart-x' ? 2.25 : 2}
      castShadow={!portrait} shadow-mapSize={[1024, 1024]} shadow-camera-left={-8}
      shadow-camera-right={8} shadow-camera-top={6} shadow-camera-bottom={-6}
      shadow-normalBias={.035} shadow-radius={4} />
    <mesh geometry={geometry.scenery} material={finishes} castShadow receiveShadow dispose={null} />
    {geometry.moving && <mesh ref={foreground} geometry={geometry.moving} material={finishes} castShadow receiveShadow dispose={null} />}
    {id === 'tradesman' && <Suspense fallback={null}><WorkshopTablet /></Suspense>}
    {id === 'smart-x' && <OrbitalEnvironment earth={earth} clouds={clouds} marker={marker} />}
  </>
}

export default function LiveWorld({ id, stage }: { id: SceneId; stage: RefObject<HTMLElement> }) {
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const callbacks = useMemo(() => ({
    onReady: () => setReady(true),
    onLost: () => setFailed(true),
  }), [])
  const mobile = useThreeDprLimit()

  if (failed) return null
  return <div className="scene-live" data-ready={ready} aria-hidden="true">
    <Canvas frameloop="demand" dpr={[1, mobile ? 1 : 1.5]} shadows
      camera={{ near: .1, far: 120 }} gl={{ alpha: false, antialias: true }} fallback={null}>
      <World id={id} stage={stage} {...callbacks} />
    </Canvas>
  </div>
}

function useThreeDprLimit() {
  const [mobile, setMobile] = useState(true)
  useEffect(() => {
    const query = window.matchMedia('(max-width: 760px), (max-aspect-ratio: 4/5)')
    const update = () => setMobile(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return mobile
}
