'use client'

import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'

interface TechItem {
  name: string
  icon: string
  category: string
}

const techStack: TechItem[] = [
  { name: 'JavaScript', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg', category: 'languages' },
  { name: 'Python', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg', category: 'languages' },
  { name: 'C', icon: 'https://static.vecteezy.com/system/resources/thumbnails/048/332/171/small_2x/c-programming-icon-free-png.png', category: 'languages' },
  { name: 'C++', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg', category: 'languages' },
  { name: 'SQL', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg', category: 'languages' },

  { name: 'React', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg', category: 'frameworks' },
  { name: 'Next.js', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg', category: 'frameworks' },
  { name: 'Node.js', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg', category: 'frameworks' },
  { name: 'Express', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/express/express-original.svg', category: 'frameworks' },

  { name: 'Git', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg', category: 'tools' },
  { name: 'Mongodb', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg', category: 'tools' },
  { name: 'Firebase', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg', category: 'tools' },
  { name: 'Figma', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/figma/figma-original.svg', category: 'tools' },

  { name: 'Arduino', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/arduino/arduino-original.svg', category: 'robotics' },
  { name: 'MicroControllers', icon: 'https://freesvg.org/img/1666364456Esp32_devkitc_v4.png', category: 'robotics' },
  { name: 'Sensors', icon: 'https://cdn-icons-png.flaticon.com/512/2540/2540201.png', category: 'robotics' },
  { name: 'Raspberry Pi', icon: 'https://www.raspberrypi.com/app/uploads/2022/02/COLOUR-Raspberry-Pi-Symbol-Registered.png', category: 'robotics' }
]

export default function TechStack() {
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
          tools & technologies
        </motion.p>

        {/* title */}
        <motion.h2
          className="text-3xl sm:text-4xl md:text-6xl font-semibold text-white mb-12 md:mb-20"
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
        >
          what I work with ?
        </motion.h2>

        {/* grid */}
        <motion.div
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-6 gap-y-10 sm:gap-x-10 sm:gap-y-16"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.8, delay: 0.1 }}
        >
          {techStack.map((tech, index) => (
            <motion.div
              key={tech.name}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: Math.min(index * 0.025, 0.25) }}
              className="flex flex-col items-start"
            >
              {/* ios-style icon */}
              <div className="w-16 h-16 rounded-[18px] bg-white/5 border border-white/10 flex items-center justify-center mb-4">
                <img
                  src={tech.icon}
                  alt={tech.name}
                  width={36}
                  height={36}
                  loading="lazy"
                  decoding="async"
                  className="w-9 h-9 object-contain"
                />
              </div>

              {/* label */}
              <p className="text-white text-sm font-medium">
                {tech.name}
              </p>

              <span className="text-white/40 text-xs mt-1">
                {tech.category}
              </span>
            </motion.div>
          ))}
        </motion.div>

        {/* footer note */}
        <motion.p
          className="mt-16 md:mt-32 text-white/40 text-sm max-w-2xl"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          TOOLS CHANGE, FUNDAMENTALS DON'T.
        </motion.p>
      </div>
    </section>
  )
}
