'use client'

import { motion } from 'framer-motion'

export default function Footer() {
  return (
    <footer className="relative py-10 sm:py-12 px-5 sm:px-6 border-t border-white/10">
      <div className="max-w-7xl mx-auto">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <p className="text-white/60 mb-4">
            built inbetween exam gaps
          </p>
          
          <p className="text-white/40 text-sm">
             not your average vibe coder.
          </p>
          
          <div className="mt-6 flex flex-wrap justify-center gap-5 sm:gap-6">
            <motion.a
              href="https://github.com/hrishikeshjh"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/60 hover:text-white transition-colors hoverable"
              whileHover={{ scale: 1.1, y: -2 }}
            >
              github
            </motion.a>
            <motion.a
              href="https://www.linkedin.com/in/hrishikesh-jha-a2a803265/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/60 hover:text-white transition-colors hoverable"
              whileHover={{ scale: 1.1, y: -2 }}
            >
              linkedIn
            </motion.a>
            <motion.a
              href="mailto:hrishikeshjhawork@gmail.com"
              className="text-white/60 hover:text-white transition-colors hoverable"
              whileHover={{ scale: 1.1, y: -2 }}
            >
              email
            </motion.a>
          </div>
        </motion.div>
      </div>
    </footer>
  )
}
