import type { Metadata } from 'next'
import Link from 'next/link'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import OrbitStudy from '@/components/OrbitStudy'
import KineticStudy from '@/components/KineticStudy'
import { Arrow } from '@/components/Studio'

export const metadata: Metadata = {
  title: 'Playground · Reshaan Govender',
  description: 'Interactive studies in orbital motion and procedural sculpture.',
}

export default function Playground() {
  return <div id="top">
    <Navigation />
    <main id="main-content" className="frame playground">
      <header className="project-header">
        <h1>Playground</h1>
        <p className="project-lede">Small experiments in motion and rendering.</p>
        <Link className="text-link" href="/playground/odyssey">Try the Odyssey night ferry study <Arrow /></Link>
      </header>
      <section id="orbits" className="section playground-grid">
        <div>
          <h2>Orbit study</h2>
          <p>Scrub through ten years of planetary motion. The orbital periods are approximate, and sizes and distances are compressed so all eight planets fit on one screen.</p>
          <Link className="text-link" href="/projects/solar-system">Read about the original project <Arrow /></Link>
        </div>
        <OrbitStudy />
      </section>
      <section id="sculpture" className="section playground-grid">
        <div>
          <h2>Vane study</h2>
          <p>A ribbon of polished fins rendered in WebGL. Drag the sculpture or use the buttons to see how the reflections change.</p>
        </div>
        <KineticStudy />
      </section>
    </main>
    <Footer />
  </div>
}
