import Navigation from '@/components/Navigation'
import Hero from '@/components/Hero'
import About from '@/components/About'
import PortfolioStory from '@/components/PortfolioStory'
import Projects from '@/components/Projects'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'
import './story.css'

export default function Home() {
  return (
    <div id="top" className="portfolio-home">
      <Navigation />
      <main id="main-content">
        <Hero />
        <PortfolioStory />
        <About />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
