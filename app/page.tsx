'use client'

import CustomCursor from '@/components/CustomCursor'
import Starfield from '@/components/Starfield'
import DustAssembleSection from '@/components/DustAssembleSection'

import Hero from '@/components/Hero'
import About from '@/components/About'
import TechStack from '@/components/TechStack'
import Projects from '@/components/Projects'
import Robotics from '@/components/Robotics'
import Education from '@/components/Education'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'

export default function Home() {
  return (
    <main className="relative min-h-screen bg-cosmic-dark overflow-hidden">
      {/* deepest background */}
      <Starfield />

      {/* ambient space events */}
      

      {/* custom cursor (above effects, below content) */}
      <CustomCursor />

      {/* main content */}
      <div className="relative z-10">
        <Hero />

        <DustAssembleSection>
          <About />
        </DustAssembleSection>

        <DustAssembleSection>
          <TechStack />
        </DustAssembleSection>

        <DustAssembleSection>
          <Projects />
        </DustAssembleSection>

        <DustAssembleSection>
          <Robotics />
        </DustAssembleSection>

        <DustAssembleSection>
          <Education />
        </DustAssembleSection>

        <DustAssembleSection>
          <Contact />
        </DustAssembleSection>

        <Footer />
      </div>
    </main>
  )
}
