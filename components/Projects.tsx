'use client'

import { motion, AnimatePresence, useInView } from 'framer-motion'
import { useRef, useState } from 'react'
import projectsData from '@/data/projects.json'

export interface Project {
  id: string
  title: string
  icon: string
  subtitle: string
  description: string
  tech: string[]
  features: string[]
  impact: string
  iconImage?: string
  repoUrl?: string
  liveUrl?: string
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

export function ProjectModal({
  project,
  onClose,
}: {
  project: Project
  onClose: () => void
}) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/75 backdrop-blur-md" />

      <motion.div
        className="relative bg-[#0d0d12]/95 border border-white/10 rounded-3xl p-6 md:p-10 max-w-4xl w-full max-h-[85vh] overflow-y-auto z-[60] shadow-2xl"
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        transition={{ type: 'spring', stiffness: 200, damping: 22 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 flex items-center justify-center text-white cursor-pointer transition-all z-20"
          aria-label="Close modal"
        >
          ✕
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-10 pt-4">
          {/* Left Column: Title, Subtitle, Description, Links */}
          <div className="lg:col-span-7 space-y-6">
            {project.iconImage ? (
              <div className="w-20 h-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden p-4">
                <img
                  src={project.iconImage}
                  alt={project.title}
                  width={48}
                  height={48}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain filter invert opacity-90"
                />
              </div>
            ) : project.icon ? (
              <div className="text-5xl">{project.icon}</div>
            ) : null}

            <div>
              <h2 className="text-3xl md:text-4xl font-semibold text-white mb-2 leading-tight">
                {project.title.toLowerCase()}
              </h2>
              <p className="text-lg md:text-xl text-white/50 font-light">
                {project.subtitle.toLowerCase()}
              </p>
            </div>

            <p className="text-white/70 text-base md:text-lg leading-relaxed font-light">
              {project.description.toLowerCase()}
            </p>

            {/* Repository & Demo links */}
            {(project.repoUrl || project.liveUrl) && (
              <div className="flex flex-wrap gap-4 pt-4">
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 rounded-2xl bg-white text-black font-semibold hover:bg-white/90 active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer text-sm"
                  >
                    view repository
                  </a>
                )}
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 rounded-2xl bg-white/5 border border-white/10 text-white font-semibold hover:bg-white/10 active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer text-sm"
                  >
                    live demo
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Key Features, Tech, Impact */}
          <div className="lg:col-span-5 space-y-8 lg:border-l lg:border-white/10 lg:pl-8">
            {/* Tech Stack */}
            <div>
              <h3 className="text-xs font-semibold text-white/40 mb-3 uppercase tracking-widest">technologies</h3>
              <div className="flex flex-wrap gap-2">
                {project.tech.map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/5 text-white/75 text-xs font-medium"
                  >
                    {tech.toLowerCase()}
                  </span>
                ))}
              </div>
            </div>

            {/* Features */}
            {project.features && project.features.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-white/40 mb-3 uppercase tracking-widest">key features</h3>
                <ul className="space-y-3 text-white/60 text-sm font-light">
                  {project.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-white/40 shrink-0">→</span>
                      <span>{feature.toLowerCase()}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Impact */}
            {project.impact && (
              <div>
                <h3 className="text-xs font-semibold text-white/40 mb-2 uppercase tracking-widest">impact</h3>
                <p className="text-white/70 text-sm font-light italic leading-relaxed">
                  {project.impact.toLowerCase()}
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function Projects({
  onSelectProject,
}: {
  onSelectProject: (project: Project) => void
}) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, amount: 'some' })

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
          {(projectsData as Project[]).map((project) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{
                duration: 0.45,
                ease: 'easeOut',
              }}
            >
              <ProjectRow
                project={project}
                onClick={() => onSelectProject(project)}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
