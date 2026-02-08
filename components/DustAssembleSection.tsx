'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'

export default function DustAssembleSection({
  children,
}: {
  children: ReactNode
}) {
  return (
    <div className="relative overflow-hidden">
      {/* dust particles */}
      <div className="absolute inset-0 pointer-events-none">
        {Array.from({ length: 500 }).map((_, i) => (
          <motion.span
            key={i}
            className="absolute w-1 h-1 rounded-full bg-white/30"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
            }}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{
              opacity: [0, 1, 0],
              y: [-60, -120],
            }}
            transition={{
              duration: 1.8,
              delay: Math.random() * 0.4,
              ease: 'easeOut',
            }}
            viewport={{ once: true }}
          />
        ))}
      </div>

      {/* assembling content */}
      <motion.div
        initial={{
          opacity: 0,
          y: 60,
          scale: 0.9,
          filter: 'blur(10px)',
        }}
        whileInView={{
          opacity: 1,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
        }}
        transition={{
          duration: 1,
          ease: 'easeOut',
        }}
        viewport={{ once: true, margin: '-100px' }}
      >
        {children}
      </motion.div>
    </div>
  )
}
