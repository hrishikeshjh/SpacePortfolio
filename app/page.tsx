'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import CustomCursor from '@/components/CustomCursor'
import Starfield from '@/components/Starfield'
import BackgroundVideo from '@/components/BackgroundVideo'
import DustAssembleSection from '@/components/DustAssembleSection'
import Hero from '@/components/Hero'
import type { Project } from '@/components/Projects'

// Code-split below-the-fold sections and modal so Hero mounts and hydrates fast
const About = dynamic(() => import('@/components/About'))
const TechStack = dynamic(() => import('@/components/TechStack'))
const Projects = dynamic(() => import('@/components/Projects'))
const ProjectModal = dynamic(
  () => import('@/components/Projects').then((mod) => mod.ProjectModal),
  { ssr: false }
)
const Resume = dynamic(() => import('@/components/Resume'))
const Robotics = dynamic(() => import('@/components/Robotics'))
const Education = dynamic(() => import('@/components/Education'))
const Contact = dynamic(() => import('@/components/Contact'))
const Footer = dynamic(() => import('@/components/Footer'))

export default function Home() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative min-h-screen bg-cosmic-dark overflow-x-clip">
        {/* deepest background */}
        <BackgroundVideo />
        <Starfield />

        {/* custom cursor (above effects, below content) */}
        <CustomCursor />

        {/* main content */}
        <div className="relative z-10">
          <Hero />

          <DustAssembleSection intrinsicHeight={560}>
            <About />
          </DustAssembleSection>

          <DustAssembleSection intrinsicHeight={860}>
            <TechStack />
          </DustAssembleSection>

          <DustAssembleSection intrinsicHeight={3200}>
            <Projects onSelectProject={setSelectedProject} />
          </DustAssembleSection>

          <DustAssembleSection intrinsicHeight={820}>
            <Resume />
          </DustAssembleSection>

          <DustAssembleSection intrinsicHeight={1650}>
            <Robotics />
          </DustAssembleSection>

          <DustAssembleSection intrinsicHeight={720}>
            <Education />
          </DustAssembleSection>

          <DustAssembleSection intrinsicHeight={780}>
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
    </MotionConfig>
  )
}
