'use client'

import { useEffect } from 'react'

export default function Motion() {
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const masthead = document.querySelector<HTMLElement>('.masthead')
    let frame = 0
    const updateProgress = () => {
      frame = 0
      const distance = document.documentElement.scrollHeight - window.innerHeight
      const progress = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0
      masthead?.style.setProperty('--reading-progress', String(progress))
    }
    const scheduleProgress = () => {
      if (!frame) frame = requestAnimationFrame(updateProgress)
    }
    const layout = new ResizeObserver(scheduleProgress)
    layout.observe(document.body)
    window.addEventListener('scroll', scheduleProgress, { passive: true })
    window.addEventListener('resize', scheduleProgress)
    updateProgress()

    const animations = new Set<Animation>()
    const observer = 'IntersectionObserver' in window && 'animate' in Element.prototype ? new IntersectionObserver((entries, intersectionObserver) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        intersectionObserver.unobserve(entry.target)
        if (preference.matches || entry.boundingClientRect.top < 0) continue
        const animation = entry.target.animate(
          [{ opacity: .45, transform: 'translateY(34px)' }, { opacity: 1, transform: 'none' }],
          { duration: 780, easing: 'cubic-bezier(.16,.7,.22,1)' }
        )
        animations.add(animation)
        animation.onfinish = () => animations.delete(animation)
      }
    }, { threshold: .08 }) : null
    document.querySelectorAll('.section-heading, .world-copy, .about-grid, .education-grid, .contact-grid').forEach(el => observer?.observe(el))
    const cancel = () => {
      animations.forEach(animation => animation.cancel())
      animations.clear()
    }
    preference.addEventListener('change', cancel)
    return () => {
      observer?.disconnect()
      layout.disconnect()
      window.removeEventListener('scroll', scheduleProgress)
      window.removeEventListener('resize', scheduleProgress)
      cancelAnimationFrame(frame)
      masthead?.style.removeProperty('--reading-progress')
      preference.removeEventListener('change', cancel)
      cancel()
    }
  }, [])
  return null
}
