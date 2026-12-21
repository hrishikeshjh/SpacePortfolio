'use client'

import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'

export default function About() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, amount: 'some' })

  return (
    <section ref={ref} className="relative py-20 sm:py-28 md:py-40 px-5 sm:px-6">
      <div className="max-w-6xl mx-auto">
        {/* kicker */}
        <motion.p
          className="text-sm uppercase tracking-widest text-white/40 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          about
        </motion.p>

        {/* headline */}
        <motion.h2
          className="text-3xl sm:text-4xl md:text-6xl font-semibold text-white mb-8 md:mb-12"
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          builder at heart.
        </motion.h2>

        {/* body */}
        <motion.div
          className="space-y-6 sm:space-y-8 md:space-y-10 max-w-3xl"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.8, delay: 0.1 }}
        >
          <p className="text-lg sm:text-xl md:text-2xl text-white/80 leading-relaxed font-light">
            i design and build digital systems that feel intentional — from
            immersive web experiences to intelligent software that blends
            fullstack engineering, robotics, and ai.
          </p>

          <p className="text-lg sm:text-xl md:text-2xl text-white/60 leading-relaxed font-light">
            my work lives at the intersection of code, hardware, and real-world
            impact, with a growing focus on sustainability-driven innovation and
            products that genuinely matter.
          </p>
        </motion.div>
      </div>
    </section>
  )
}
