import type { Metadata } from 'next'
import Link from 'next/link'
import OdysseyApproach from '@/components/OdysseyApproach'
import { Arrow } from '@/components/Studio'
import './odyssey.css'

export const metadata: Metadata = {
  title: 'Odyssey motion study · Reshaan Govender',
  description: 'An experimental scroll-controlled night ferry approach rendered in Blender for the Odyssey case study.',
  robots: { index: false, follow: true },
}

export default function OdysseyMotionStudy() {
  return <div className="odyssey-study">
    <header className="odyssey-nav">
      <nav className="odyssey-width" aria-label="Motion study navigation">
        <Link href="/playground">← Playground</Link>
        <Link href="/projects/odyssey">Odyssey case study <Arrow /></Link>
      </nav>
    </header>
    <main>
      <header className="odyssey-opening odyssey-width">
        <p className="odyssey-label">Odyssey · Motion study</p>
        <h1>Night crossing.</h1>
        <p>A ferry makes its final approach to an island harbour. Move it toward the quay with your scroll, then see what happens when your phone loses signal.</p>
        <a href="#approach" className="odyssey-primary">Begin the approach <Arrow direction="down" /></a>
      </header>
      <OdysseyApproach />
      <section id="arrival" className="odyssey-arrival odyssey-width">
        <p className="odyssey-label">Odyssey · Offline travel</p>
        <h2>Off the ferry. Still on track.</h2>
        <p>Odyssey keeps a traveller’s boarding passes and trip plans available offline. I worked on persisting changes on Android and synchronising them when the connection returns.</p>
        <Link className="odyssey-primary" href="/projects/odyssey">Explore the Odyssey project <Arrow /></Link>
      </section>
    </main>
  </div>
}
