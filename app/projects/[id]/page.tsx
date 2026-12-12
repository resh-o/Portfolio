import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { Arrow, Tags } from '@/components/Studio'
import TradesmanWalkthrough from '@/components/TradesmanWalkthrough'
import { projects } from '@/data/projects'

type PageProps = { params: { id: string } }

const headlines: Record<string, string> = {
  tradesman: 'From job description to itemised quote',
  'smart-hydro': 'One growing unit, two operator interfaces',
  'smart-x': 'Live positions and simulated health in one dashboard',
  odyssey: 'An itinerary that travels offline',
  agora: 'A philosophy seminar in the terminal',
  'solar-system': 'A solar system built in the browser',
}

const flows: Record<string, { title: string; detail: string }[]> = {
  tradesman: [
    { title: 'Describe the job', detail: 'The tradesperson enters a plain-language description of the work.' },
    { title: 'Build the estimate', detail: 'The app uses AI to turn that description into line items with local pricing.' },
    { title: 'Review and send', detail: 'The app generates a shareable quote document and supports email delivery.' },
  ],
  'smart-hydro': [
    { title: 'Growing unit', detail: 'An ESP32 connects the equipment to the software.' },
    { title: 'Shared API', detail: 'ASP.NET Core and PostgreSQL provide a common backend.' },
    { title: 'Operator interfaces', detail: 'The dashboard and Android app work from the same system data.' },
  ],
  'smart-x': [
    { title: 'Orbit data', detail: 'The API batches N2YO position requests to stay within the source rate limit.' },
    { title: 'Telemetry simulation', detail: 'A separate simulation supplies battery, temperature and transponder readings.' },
    { title: 'Live dashboard', detail: 'SignalR streams updates to the React dashboard, where the globe and health readings appear together.' },
  ],
  odyssey: [
    { title: 'Edit on the phone', detail: 'Trip details are accessible from the Android app.' },
    { title: 'Store changes in Room', detail: 'Local data remains available when the device loses signal.' },
    { title: 'Sync on reconnection', detail: 'The app synchronises changes after the phone gets back online.' },
  ],
}

export function generateStaticParams() {
  return projects.map(({ id }) => ({ id }))
}

export function generateMetadata({ params }: PageProps): Metadata {
  const project = projects.find(({ id }) => id === params.id)
  return project ? { title: `${project.name} · Reshaan Govender`, description: project.tagline } : {}
}

export default function ProjectPage({ params }: PageProps) {
  const index = projects.findIndex(({ id }) => id === params.id)
  const project = projects[index]
  if (!project) notFound()
  const next = projects[(index + 1) % projects.length]
  const flow = flows[project.id]
  const cover = project.id === 'tradesman' ? '/work/workshop.webp' : `/work/scenes/${project.id}.webp`

  return (
    <div id="top">
      <Navigation />
      <main id="main-content">
        <header className="project-header frame">
          <Link className="text-link project-back" href="/#library"><span aria-hidden="true">←</span> All projects</Link>
          <div className="project-header-grid">
            <div>
              <p className="eyebrow">{project.kind ?? project.status ?? 'Project'} · {project.year}</p>
              <h1>{project.name}</h1>
            </div>
            <div>
              <p className="project-lede">{project.tagline}</p>
              <div className="project-links">
                {project.liveSiteUrl && <a className="btn primary" href={project.liveSiteUrl}>Visit live site <Arrow /></a>}
                {(project.demo || project.id === 'tradesman') && <a className="text-link" href="#demo">See the product <Arrow direction="down" /></a>}
                {project.github && <a className="text-link" href={project.github}>Source code <Arrow /></a>}
                {project.id === 'solar-system' && <Link className="btn primary" href="/playground#orbits">Try the orbit study <Arrow /></Link>}
              </div>
            </div>
          </div>
        </header>
        {project.featured && <div className={`project-cover frame project-cover-${project.id}`}>
          <Image src={cover} alt="" fill priority sizes="(max-width: 760px) 90vw, 85vw" />
        </div>}
        <div className="frame project-article">
          <section className="project-overview">
            <h2>{headlines[project.id]}</h2>
            <p>{project.description}</p>
            {project.metrics && <dl className="metrics">{project.metrics.map(metric => <div key={metric.label}><dt>{metric.label}</dt><dd>{metric.value}</dd></div>)}</dl>}
          </section>
          {project.id === 'tradesman' && <section id="demo" className="project-section"><h2>Inside the product</h2><TradesmanWalkthrough /></section>}
          {project.demo && <section id="demo" className="project-section">
            <h2>Dashboard walkthrough</h2>
            <video className="project-demo" controls playsInline preload="none" poster={project.demo.poster} src={project.demo.video} aria-label={`${project.name} dashboard walkthrough`} />
          </section>}
          <div className="project-detail-grid">
            <section><h2>The problem</h2><p>{project.problem}</p></section>
            {project.contribution && <section><h2>My contribution</h2><p>{project.contribution}</p></section>}
            {project.learned && <section><h2>What I learned</h2><p>{project.learned}</p></section>}
          </div>
          {flow && <section className="project-section">
            <h2>How it works</h2>
            <ol className="project-flow">{flow.map(step => <li key={step.title}><h3>{step.title}</h3><p>{step.detail}</p></li>)}</ol>
          </section>}
          <div className="project-detail-grid">
            <section><h2>What it does</h2><ul className="feature-list">{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul></section>
            <section><h2>Built with</h2><Tags items={project.tech} /></section>
          </div>
          <Link className="project-next" href={`/projects/${next.id}`}>
            <span><span className="eyebrow">Next project</span><strong>{next.name}</strong></span><Arrow />
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  )
}
