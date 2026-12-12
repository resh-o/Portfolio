import { useEffect, useRef, useState } from 'react'

export function useActiveWorld() {
  const worlds = useRef<HTMLDivElement>(null)
  const [activeWorld, setActiveWorld] = useState<string>()
  useEffect(() => {
    const container = worlds.current
    if (!container || !('IntersectionObserver' in window)) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sections = Array.from(container.children)
    let frame = 0
    const update = () => {
      frame = 0
      const viewport = window.innerHeight
      const center = viewport / 2
      const active = sections.find(section => {
        const { top, bottom, height } = section.getBoundingClientRect()
        return top <= center && bottom > center && Math.min(bottom, viewport) - Math.max(top, 0) >= Math.min(height, viewport) * .3
      })
      setActiveWorld(document.hidden || motion.matches ? undefined : active?.id)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const preload = new IntersectionObserver(entries => {
      if (motion.matches || !entries.some(entry => entry.isIntersecting)) return
      void import('./LiveWorld').catch(() => {})
      preload.disconnect()
    }, { rootMargin: '320px' })
    preload.observe(container)

    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    document.addEventListener('visibilitychange', schedule)
    motion.addEventListener('change', schedule)
    schedule()
    return () => {
      cancelAnimationFrame(frame)
      preload.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      document.removeEventListener('visibilitychange', schedule)
      motion.removeEventListener('change', schedule)
    }
  }, [])
  return { activeWorld, worlds }
}
