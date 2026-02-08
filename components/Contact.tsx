'use client'

import { motion, useInView } from 'framer-motion'
import { useRef, useState } from 'react'

export default function Contact() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  const gmailLink = `https://mail.google.com/mail/?view=cm&fs=1&to=hrishikeshjhawork@gmail.com&su=${encodeURIComponent(
    'new message from portfolio'
  )}&body=${encodeURIComponent(
    `from: ${email}\n\nmessage:\n${message}`
  )}`

  return (
    <section id="contact" ref={ref} className="relative py-40 px-6">
      <div className="max-w-6xl mx-auto">
        {/* kicker */}
        <motion.p
          className="text-sm uppercase tracking-widest text-white/40 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          contact
        </motion.p>

        {/* headline */}
        <motion.h2
          className="text-4xl md:text-6xl font-semibold text-white mb-12"
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
        >
          let’s build something together.
        </motion.h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          {/* left side */}
          <motion.div
            className="space-y-10 max-w-xl"
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            <p className="text-lg text-white/70 leading-relaxed">
              if you have an idea, a problem to solve, or just want to say hi —
              i’m always open to conversations that lead somewhere meaningful.
            </p>

            {/* contact rows */}
            <div className="space-y-4">
              {/* email */}
              <a
                href="mailto:hrishikeshjhawork@gmail.com"
                className="flex items-center gap-5 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
              >
                <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-xl">
                  @
                </div>
                <span className="text-white">
                  hrishikeshjhawork@gmail.com
                </span>
              </a>

              {/* kolkata → maps */}
              <a
                href="https://www.google.com/maps/place/Kolkata,+West+Bengal"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-5 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
              >
                <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-xl">
                  @
                </div>
                <span className="text-white/80">
                  typing in kolkata.
                </span>
              </a>

              {/* linkedin */}
              <a
                href="https://www.linkedin.com/in/hrishikesh-jha-a2a803265/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-5 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
              >
                <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-xl">
                  &
                </div>
                <span className="text-white">i generally write blogs here.</span>
              </a>
            </div>
          </motion.div>

          {/* right side — gmail-based send */}
          <motion.div
            className="space-y-6 max-w-xl"
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.15 }}
          >
            <input
              type="email"
              placeholder="your special name -"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-white/40 focus:outline-none focus:border-white/30 transition-colors"
            />

            <textarea
              placeholder="tell me something we can catch up on -"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={6}
              required
              className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-white/40 focus:outline-none focus:border-white/30 transition-colors resize-none"
            />

            {/* REAL SEND */}
            <a
              href={gmailLink}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center justify-center px-8 py-4 rounded-2xl font-medium transition-colors ${
                email && message
                  ? 'bg-white text-black hover:bg-white/90'
                  : 'bg-white/20 text-white/40 pointer-events-none'
              }`}
            >
              send
            </a>

            <p className="text-xs text-white/40">
               gmail in a new tab.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
