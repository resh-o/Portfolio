import Navigation from '@/components/Navigation'
import About from '@/components/About'
import ProjectChapters from '@/components/ProjectChapters'
import Projects from '@/components/Projects'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'
import './chapters.css'
import './about.css'
import './opening.css'

export default function Home() {
  return (
    <div id="top" className="portfolio-home">
      <Navigation overlayWork />
      <main id="main-content">
        <ProjectChapters />
        <About />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
