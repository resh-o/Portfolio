import Navigation from '@/components/Navigation'
import Motion from '@/components/Motion'
import Hero from '@/components/Hero'
import About from '@/components/About'
import Projects from '@/components/Projects'
import Academics from '@/components/Academics'
import Skills from '@/components/Skills'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'

export default function Home() {
  return (
    <div id="top">
      <Motion />
      <Navigation />
      <main id="main-content">
        <Hero />
        <Projects />
        <About />
        <Academics />
        <Skills />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
