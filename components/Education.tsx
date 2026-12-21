'use client'

import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'

const education = [
  {
    institution: 'techno india university',
    degree: 'BTECH in computer science & engineering',
    period: 'expected 2028',
    highlights: [
      'artificial intelligence',
      'machine learning',
      'full stack development',
      'google cloud',
    ],
  },
  {
    institution: 'asian international school',
    degree: 'CBSE',
    period: 'completed 2024',
    highlights: [
      'physics',
      'mathematics',
      'chemistry',
      'biology (yes, all of them)',
    ],
  },
]

export default function Education() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, amount: 'some' })

  return (
    <section ref={ref} className="relative py-20 sm:py-28 md:py-40 px-5 sm:px-6">
      <div className="max-w-5xl mx-auto">
        {/* kicker */}
        <motion.p
          className="text-sm uppercase tracking-widest text-white/40 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          learning, formally.
        </motion.p>

        {/* title */}
        <motion.h2
          className="text-3xl sm:text-4xl md:text-6xl font-semibold text-white mb-12 md:mb-20"
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          education.
        </motion.h2>

        {/* timeline */}
        <div className="space-y-14 md:space-y-24 relative">
          {education.map((edu) => (
            <motion.div
              key={edu.institution}
              className="relative pl-0 sm:pl-8"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{
                duration: 0.5,
                ease: 'easeOut',
              }}
            >
              
              {/* header */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-3">
                <h3 className="text-2xl md:text-4xl font-semibold text-white">
                  {edu.institution}
                </h3>
                <span className="text-white/50 text-sm mt-2 md:mt-0">
                  {edu.period}
                </span>
              </div>

              {/* degree */}
              <p className="text-lg text-white/70 mb-6">
                {edu.degree}
              </p>

              {/* highlights */}
              <div className="flex flex-wrap gap-x-6 gap-y-3 text-white/60">
                {edu.highlights.map((highlight) => (
                  <span key={highlight} className="text-sm">
                    {highlight}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* footer note */}
        <motion.p
          className="mt-16 md:mt-32 text-white/40 text-sm max-w-2x1"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          education gave me structure. curiosity did the rest.
        </motion.p>
      </div>
    </section>
  )
}
