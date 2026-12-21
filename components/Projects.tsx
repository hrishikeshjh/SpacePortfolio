'use client'

import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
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

function ProjectRow({ project }: { project: Project }) {
  const repoUrl = project.repoUrl?.trim()

  const content = (
    <div className="flex-1 pb-16 border-b border-white/10">
      <h3 className="text-2xl md:text-3xl font-semibold text-white mb-2 flex items-center gap-2">
        <span>{project.title}</span>
        {repoUrl && (
          <span
            aria-hidden="true"
            className="text-lg font-normal text-white/30 group-hover:text-white/80 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
          >
            ↗
          </span>
        )}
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
  )

  if (repoUrl) {
    return (
      <motion.a
        href={repoUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-start gap-8 cursor-pointer group"
        whileHover={{ y: -2 }}
      >
        {content}
      </motion.a>
    )
  }

  return <div className="flex items-start gap-8">{content}</div>
}

export default function Projects() {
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
              <ProjectRow project={project} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
