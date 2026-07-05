'use client'

import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'

interface RoboticsProject {
  title: string
  description: string
  tech: string[]
  icon: string
  iconImage?: string
}

const roboticsProjects: RoboticsProject[] = [
  {
    title: 'knullzone',
    description:
      'an advanced robotics platform combining real-time video streaming, ai-assisted navigation, embedded systems, and remote control. built with a modular architecture integrating computer vision and iot.',
    tech: ['esp32-cam', 'raspberry pi', 'python', 'opencv', 'flask', 'websockets'],
    icon: '',
    iconImage: 'https://cdn-icons-png.flaticon.com/512/1048/1048953.png',
  },
  {
    title: 'agrisky drone',
    description:
      'an autonomous precision agriculture platform utilizing drone-based imagery, computer vision, and ai models to track crop wellness, find dry areas, and identify diseases.',
    tech: ['python', 'flask', 'opencv', 'tensorflow', 'esp32-cam', 'raspberry pi'],
    icon: '',
    iconImage: 'https://cdn-icons-png.flaticon.com/512/2909/2909761.png',
  },
  {
    title: 'autonomous rover',
    description:
      'a dual-mode explorer rover enabling gamepad remote command alongside lidar/ultrasonic obstacle avoidance and path planning using raspberry pi and microcontrollers.',
    tech: ['raspberry pi', 'python', 'esp32', 'arduino', 'l298n', 'opencv'],
    icon: '',
    iconImage: 'https://cdn-icons-png.flaticon.com/512/2972/2972185.png',
  },
  {
    title: 'esp32-cam streaming server',
    description:
      'a lightweight mjpeg streaming server that can operate independently as an access point, providing low-latency wireless camera telemetry for robotics integration.',
    tech: ['esp32', 'arduino', 'c++'],
    icon: '',
    iconImage: 'https://cdn-icons-png.flaticon.com/512/1048/1048953.png',
  },
  {
    title: 'fire detection system',
    description:
      'an iot fire safety system utilizing flame sensors and environment data logging to trigger instant hazard detection and alert dashboards over standard protocols.',
    tech: ['esp32', 'arduino', 'openweather api'],
    icon: '',
    iconImage: 'https://cdn-icons-png.flaticon.com/512/785/785116.png',
  },
  {
    title: 'smart home automation',
    description:
      'an embedded home automation hub integrated with voice assistants through microcontrollers, managing electrical relays, energy usage, and hardware stability.',
    tech: ['esp32', 'sinric pro', 'arduino'],
    icon: '',
    iconImage: 'https://cdn-icons-png.flaticon.com/512/1046/1046857.png',
  },
]

export default function Robotics() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section id="robotics" ref={ref} className="relative py-40 px-6">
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
                      className="px-4 py-2 rounded-full text-sm text-white/85 bg-white/5 border border-white/10"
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
