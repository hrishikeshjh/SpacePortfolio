'use client'

import dynamic from 'next/dynamic'
import { MotionConfig } from 'framer-motion'
import CustomCursor from '@/components/CustomCursor'
import BackgroundVideo from '@/components/BackgroundVideo'
import DustAssembleSection from '@/components/DustAssembleSection'
import LoadingScreen from '@/components/LoadingScreen'
import Hero from '@/components/Hero'

// Code-split below-the-fold sections so Hero mounts and hydrates fast
const About = dynamic(() => import('@/components/About'))
const TechStack = dynamic(() => import('@/components/TechStack'))
const Projects = dynamic(() => import('@/components/Projects'))
const Resume = dynamic(() => import('@/components/Resume'))
const Robotics = dynamic(() => import('@/components/Robotics'))
const Education = dynamic(() => import('@/components/Education'))
const Contact = dynamic(() => import('@/components/Contact'))
const Footer = dynamic(() => import('@/components/Footer'))

export default function Home() {
  return (
    <MotionConfig reducedMotion="user">
      <LoadingScreen />
      <main className="relative min-h-screen bg-cosmic-dark overflow-x-clip">
        {/* deepest background */}
        <BackgroundVideo />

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

          <DustAssembleSection intrinsicHeight={1900}>
            <Projects />
          </DustAssembleSection>

          <DustAssembleSection intrinsicHeight={1250}>
            <Robotics />
          </DustAssembleSection>

          <DustAssembleSection intrinsicHeight={720}>
            <Education />
          </DustAssembleSection>

          <DustAssembleSection intrinsicHeight={780}>
            <Contact />
          </DustAssembleSection>

          <DustAssembleSection intrinsicHeight={820}>
            <Resume />
          </DustAssembleSection>

          <Footer />
        </div>
      </main>
    </MotionConfig>
  )
}
