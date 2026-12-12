'use client'

import Image from 'next/image'
import { useState } from 'react'

const steps = [
  {
    title: 'Manage quotes',
    image: '/work/tradesman-quotes.webp',
    description: 'The quoting dashboard keeps work organised so a tradesperson can find and follow up on past quotes.',
    alt: 'Tradesman dashboard showing a list of quotes',
  },
  {
    title: 'Review the document',
    image: '/work/tradesman-document.webp',
    description: 'Review the itemised costs and totals in the finished document before sharing it with a customer.',
    alt: 'An itemised quote document prepared by Tradesman',
  },
]

export default function TradesmanWalkthrough() {
  const [active, setActive] = useState(0)
  const step = steps[active]

  return (
    <div className="walkthrough">
      <div className="walkthrough-controls" role="group" aria-label="Quote walkthrough">
        {steps.map(({ title }, index) => (
          <button type="button" key={title} aria-pressed={active === index} onClick={() => setActive(index)}>
            {title}
          </button>
        ))}
      </div>
      <figure aria-live="polite">
        <Image src={step.image} alt={step.alt} width={1200} height={750} sizes="(max-width: 760px) 90vw, 1000px" />
        <figcaption>{step.description}</figcaption>
      </figure>
    </div>
  )
}
