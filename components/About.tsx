import CvRequest from './CvRequest'
import Image from 'next/image'
import Link from 'next/link'
import { MapPin } from 'lucide-react'
import { academics } from '@/data/academics'
import portrait from '@/public/reshaan-govender.jpg'
import Academics from './Academics'
import Skills from './Skills'

export default function About() {
  return (
    <section className="about-panel" id="about" aria-labelledby="about-title">
      <div className="frame section">
        <div className="about-grid">
          <figure className="about-portrait">
            <Image
              src={portrait}
              alt="Reshaan Govender"
              sizes="(max-width: 704px) 88vw, (max-width: 1440px) 35vw, 480px"
              placeholder="blur"
              quality={90}
            />
            <figcaption><MapPin aria-hidden size={15} />{academics.location}</figcaption>
          </figure>
          <div className="about-copy">
            <p className="chapter-label">About me</p>
            <h2 id="about-title">Hi, I’m <em>Reshaan.</em></h2>
            <p className="about-lead">
              I’m a software developer and Computer Science graduate. My favourite part of a project
              is figuring out how the pieces talk to each other.
            </p>
            <div className="prose">
              <p>
                I built <Link href="/projects/tradesman">Tradesman</Link> on my own to help South African
                tradespeople turn a job description into an itemised quote. I designed the AI-assisted
                quoting workflow and connected it to payment and email services.
              </p>
              <p>
                On <Link href="/projects/smart-hydro">Smart Hydro</Link>, I mapped out how a greenhouse
                controller, a web dashboard and an Android app would share data. Then a teammate
                and I built the API that connects them.
              </p>
              <p>
                I like building terminal tools for fun. In <Link href="/projects/agora">Agora</Link>,
                you can pick two philosophers and have them debate a question of your choice.
                Lately I’ve been experimenting with running language models locally.
              </p>
            </div>
            <CvRequest className="btn primary" />
          </div>
        </div>
        <Academics />
        <Skills />
      </div>
    </section>
  )
}
