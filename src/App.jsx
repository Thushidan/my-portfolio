import { MotionConfig } from 'framer-motion'
import About from './components/About'
import Background from './components/Background'
import Contact from './components/Contact'
import CursorGlow from './components/CursorGlow'
import Experience from './components/Experience'
import Footer from './components/Footer'
import Hero from './components/Hero'
import Navbar from './components/Navbar'
import Nova from './components/nova/Nova'
import Skills from './components/Skills'
import Terminal from './components/Terminal'

export default function App() {
  return (
    // reducedMotion="user" tones animations down for visitors who ask their OS for less motion.
    <MotionConfig reducedMotion="user">
      {/* #page is made inert while Nova's intro covers it. */}
      <div id="page">
        <a
          href="#about"
          className="sr-only z-[70] rounded-lg bg-emerald-400 px-4 py-2 font-semibold text-black focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
        >
          Skip to content
        </a>
        <Background />
        <Navbar />
        <main className="relative z-10 overflow-x-clip">
          <Hero />
          <About />
          <Skills />
          <Experience />
          <Terminal />
          <Contact />
        </main>
        <Footer />
      </div>
      <Nova />
      <CursorGlow />
    </MotionConfig>
  )
}
