'use client'

import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import CustomCursor from '@/components/CustomCursor'
import Starfield from '@/components/Starfield'
import BackgroundVideo from '@/components/BackgroundVideo'
import DustAssembleSection from '@/components/DustAssembleSection'

import Hero from '@/components/Hero'
import About from '@/components/About'
import TechStack from '@/components/TechStack'
import Projects, { Project, ProjectModal } from '@/components/Projects'
import Resume from '@/components/Resume'
import Robotics from '@/components/Robotics'
import Education from '@/components/Education'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'

export default function Home() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)

  return (
    <main className="relative min-h-screen bg-cosmic-dark overflow-hidden">
      {/* deepest background */}
      <BackgroundVideo />
      <Starfield />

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
          <Projects onSelectProject={setSelectedProject} />
        </DustAssembleSection>

        <DustAssembleSection>
          <Resume />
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

      {/* Project Details Modal (rendered outside transformation boundaries to center perfectly) */}
      <AnimatePresence>
        {selectedProject && (
          <ProjectModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
          />
        )}
      </AnimatePresence>
    </main>
  )
}
