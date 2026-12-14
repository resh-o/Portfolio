'use client'

import { House, Sprout, Orbit, Ship, MessagesSquare, Sun } from 'lucide-react'
import { chapterAnchor, sceneChapters } from '@/data/sceneChapters'

const icons = { tradesman: House, 'smart-hydro': Sprout, 'smart-x': Orbit, odyssey: Ship }
const stripProjects = [
  ...sceneChapters.map(({ id, name }) => ({ name, href: `#${chapterAnchor(id)}`, Icon: icons[id] })),
  { name: 'Agora', href: '/projects/agora', Icon: MessagesSquare },
  { name: 'Solar System Simulation', href: '/projects/solar-system', Icon: Sun },
]

export default function ProjectStrip() {
  return (
    <nav className="project-strip" aria-label="Jump to a project">
      <div className="strip-window">
        {/* The second copy closes the loop. Only the first is in the tab order. */}
        {[false, true].map(copy => (
          <div key={String(copy)} className="strip-track" aria-hidden={copy}>
            {stripProjects.map(({ name, href, Icon }) => (
              <a key={href} href={href} tabIndex={copy ? -1 : undefined}>
                <Icon aria-hidden strokeWidth={1.6} size={20} />
                {name}
              </a>
            ))}
          </div>
        ))}
      </div>
    </nav>
  )
}
