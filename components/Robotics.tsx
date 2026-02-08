'use client'

import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'

const roboticsProjects = [
  {
    title: 'agrisky drone',
    description:
      'an autonomous aerial system built for agricultural intelligence, capable of navigating complex terrain while detecting flora and fauna using real-time computer vision.',
    tech: ['python', 'opencv', 'tensorflow', 'raspberry pi'],
    icon: '',
  },
  {
    title: 'perseverance rover',
    description:
      'a ground-based robotic rover focused on precise navigation, obstacle avoidance, and gps-driven path planning in unpredictable environments.',
    tech: ['esp32', 'l298n', 'ultrasonic sensors', 'raspberry pi'],
    icon: '',
  },
  {
    title: 'control systems',
    description:
      'low-level embedded motor control systems designed for accuracy, responsiveness, and long-term hardware stability.',
    tech: ['arduino', 'c++', 'pwm control', 'raspberry pi'],
    icon: '',
  },
  {
    title: 'IOT sensor networks',
    description:
      'distributed sensor networks enabling real-time data collection, transmission, and analysis across connected environments.',
    tech: ['esp32', 'mqtt', 'firebase'],
    icon: '',
  },
]

export default function Robotics() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section ref={ref} className="relative py-40 px-6">
      <div className="max-w-6xl mx-auto">
        {/* kicker */}
        <motion.p
          className="text-sm uppercase tracking-widest text-white/40 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          physical systems. real-world intelligence.
        </motion.p>

        {/* title */}
        <motion.h2
          className="text-4xl md:text-6xl font-semibold mb-8 text-white"
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          robotics & embedded systems.
        </motion.h2>

        {/* subtitle */}
        <motion.p
          className="text-lg md:text-xl text-white/60 max-w-3xl mb-28"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.1 }}
        >
          a focused exploration of autonomous systems, embedded intelligence,
          and hardware-software co-design — engineered with precision and intent.
        </motion.p>

        {/* projects */}
        <div className="space-y-24">
          {roboticsProjects.map((project, index) => (
            <motion.div
              key={project.title}
              className="flex items-start gap-8"
              initial={{ opacity: 0, y: 60 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{
                duration: 0.9,
                delay: index * 0.12,
                ease: 'easeOut',
              }}
            >
              {/* icon */}
              <div className="<w-20 h-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-4xl shrink-0">
                {project.icon}
              </div>

              {/* content */}
              <div className="flex-1">
                <h3 className="text-2xl md:text-3xl font-semibold text-white mb-3">
                  {project.title}
                </h3>

                <p className="text-white/70 text-lg mb-6 leading-relaxed max-w-3xl">
                  {project.description}
                </p>

                <div className="flex flex-wrap gap-3">
                  {project.tech.map((tech) => (
                    <span
                      key={tech}
                      className="px-4 py-2 rounded-full text-sm text-white/80 bg-white/5 border border-white/10"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* capabilities */}
        <motion.div
          className="mt-40 pt-16 border-t border-white/10"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div>
              <p className="text-white text-lg mb-2">autonomy</p>
              <p className="text-white/50">
                perception-driven decision making in dynamic environments
              </p>
            </div>
            <div>
              <p className="text-white text-lg mb-2">
                embedded intelligence
              </p>
              <p className="text-white/50">
                tight integration between hardware, firmware, and software
              </p>
            </div>
            <div>
              <p className="text-white text-lg mb-2">
                real-world reliability
              </p>
              <p className="text-white/50">
                systems designed to work outside controlled lab conditions
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
