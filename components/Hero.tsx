'use client'

import { motion } from 'framer-motion'

export default function Hero() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.8,
        ease: [0.6, 0.05, 0.01, 0.9],
      },
    },
  }

  return (
    <section className="relative min-h-[100svh] flex items-center justify-center px-5 sm:px-6 py-16">
      <motion.div
        className="max-w-6xl mx-auto text-center z-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Name */}
        <motion.h1
          className="text-5xl sm:text-6xl md:text-8xl lg:text-9xl font-bold mb-6 gradient-text pb-4 leading-[1.08]"
          variants={itemVariants}
        >
          hrishikesh jha.
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          className="text-lg sm:text-xl md:text-2xl lg:text-3xl text-white/80 mb-4 font-light"
          variants={itemVariants}
        >
          full stack developer | aiml | robotics | ai systems
        </motion.p>

        <motion.p
          className="text-sm sm:text-base md:text-lg text-white/60 mb-10 sm:mb-12 max-w-2xl mx-auto"
          variants={itemVariants}
        >
          turning caffeine into scalable apps, trained models , and slightly overengineered robots.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center w-full sm:w-auto"
          variants={itemVariants}
        >
          <a href="#resume" className="w-full sm:w-auto">
            <button className="w-full sm:w-auto group relative px-8 py-4 min-h-[48px] bg-white text-black font-semibold rounded-full overflow-hidden transition-all duration-300 hover:scale-105 hoverable cursor-pointer">
              <span className="relative z-10">my resume.</span>
            </button>
          </a>

          <a href="#contact" className="w-full sm:w-auto">
            <button className="w-full sm:w-auto px-8 py-4 min-h-[48px] border-2 border-white/30 text-white font-semibold rounded-full hover:bg-white/10 hover:border-white/50 transition-all duration-300 hover:scale-105 hoverable">
              talk to me.
            </button>
          </a>
        </motion.div>
      </motion.div>
    </section>
  )
}
