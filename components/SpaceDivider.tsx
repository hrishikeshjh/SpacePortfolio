'use client'

import { motion } from 'framer-motion'

export default function SpaceDivider() {
  return (
    <div className="relative h-32 flex items-center justify-center pointer-events-none">
      {/* base line */}
      <div className="relative w-3/4 h-px bg-white/10 overflow-hidden">
        
        {/* moving scan */}
        <motion.span
          className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.8)]"
          initial={{ left: '0%', opacity: 0 }}
          animate={{ left: '100%', opacity: [0, 1, 1, 0] }}
          transition={{
            duration: 2.8,
            ease: 'easeInOut',
          }}
        />

        {/* scan glow */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-purple-400/30 to-transparent"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.6, 0] }}
          transition={{
            duration: 2.8,
            ease: 'easeInOut',
          }}
        />
      </div>
    </div>
  )
}
