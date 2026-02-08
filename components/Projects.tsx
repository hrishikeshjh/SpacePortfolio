'use client'

import { motion, AnimatePresence, useInView } from 'framer-motion'
import { useRef, useState } from 'react'
import projectsData from '@/data/projects.json'

interface Project {
  id: string
  title: string
  icon: string
  subtitle: string
  description: string
  tech: string[]
  features: string[]
  impact: string
  iconImage?: string
}

function ProjectRow({
  project,
  onClick,
}: {
  project: Project
  onClick: () => void
}) {
  return (
    <motion.div
      onClick={onClick}
      className="flex items-start gap-8 cursor-pointer group"
      whileHover={{ y: -2 }}
    >
      {project.icon && (
        <div className="w-20 h-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-4xl shrink-0">
          {project.icon}
        </div>
      )}


      {/* content */}
      <div className="flex-1 pb-16 border-b border-white/10">
        <h3 className="text-2xl md:text-3xl font-semibold text-white mb-2">
          {project.title.toLowerCase()}
        </h3>

        <p className="text-white/60 text-lg mb-4 max-w-3xl">
          {project.subtitle.toLowerCase()}
        </p>

        <p className="text-white/70 text-lg mb-6 leading-relaxed max-w-4xl">
          {project.description.toLowerCase()}
        </p>

        <div className="flex flex-wrap gap-x-6 gap-y-3 text-white/50 text-sm">
          {project.tech.map((tech) => (
            <span key={tech}>{tech.toLowerCase()}</span>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

function ProjectModal({
  project,
  onClose,
}: {
  project: Project
  onClose: () => void
}) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

      <motion.div
        className="relative bg-[#0a0a0a] rounded-3xl p-10 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        initial={{ scale: 0.96, y: 40 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, y: 40 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
        >
          ✕
        </button>

        <div className="text-5xl mb-6">{project.icon}</div>

        <h2 className="text-4xl font-semibold text-white mb-3">
          {project.title.toLowerCase()}
        </h2>

        <p className="text-xl text-white/60 mb-8">
          {project.subtitle.toLowerCase()}
        </p>

        <p className="text-lg text-white/80 mb-10 leading-relaxed">
          {project.description.toLowerCase()}
        </p>

        <div className="mb-10">
          <h3 className="text-lg text-white mb-4">technologies</h3>
          <div className="flex flex-wrap gap-3">
            {project.tech.map((tech) => (
              <span
                key={tech}
                className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-white/70 text-sm"
              >
                {tech.toLowerCase()}
              </span>
            ))}
          </div>
        </div>

        <div className="mb-10">
          <h3 className="text-lg text-white mb-4">key features</h3>
          <ul className="space-y-3 text-white/70">
            {project.features.map((feature, i) => (
              <li key={i}>→ {feature.toLowerCase()}</li>
            ))}
          </ul>
        </div>

        <div className="pt-6 border-t border-white/10">
          <h3 className="text-lg text-white mb-2">impact</h3>
          <p className="text-white/70">
            {project.impact.toLowerCase()}
          </p>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function Projects() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })
  const [selectedProject, setSelectedProject] =
    useState<Project | null>(null)

  return (
    <section id="projects" ref={ref} className="relative py-40 px-6">
      <div className="max-w-6xl mx-auto">
        {/* kicker */}
        <motion.p
          className="text-sm uppercase tracking-widest text-white/40 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          selected work
        </motion.p>

        {/* title */}
        <motion.h2
          className="text-4xl md:text-6xl font-semibold text-white mb-24"
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
        >
          projects I invest myself in.
        </motion.h2>

        {/* list */}
        <div className="space-y-24">
          {(projectsData as Project[]).map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{
                duration: 0.8,
                delay: index * 0.12,
                ease: 'easeOut',
              }}
            >
              <ProjectRow
                project={project}
                onClick={() => setSelectedProject(project)}
              />
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selectedProject && (
          <ProjectModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
          />
        )}
      </AnimatePresence>
    </section>
  )
}
