'use client'

import { motion, AnimatePresence, useInView } from 'framer-motion'
import { useRef, useState, useEffect, FormEvent } from 'react'

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string
          theme?: 'light' | 'dark' | 'auto'
          callback?: (token: string) => void
          'expired-callback'?: () => void
          'error-callback'?: () => void
        }
      ) => string
      reset: (widgetId: string) => void
      remove: (widgetId: string) => void
    }
  }
}

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

export default function Resume() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, amount: 'some' })

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [turnstileToken, setTurnstileToken] = useState('')
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const turnstileContainerRef = useRef<HTMLDivElement | null>(null)
  const turnstileWidgetIdRef = useRef<string | null>(null)

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !isInView || status === 'success') return

    const renderWidget = () => {
      if (!window.turnstile || !turnstileContainerRef.current) return
      if (turnstileWidgetIdRef.current) return

      turnstileWidgetIdRef.current = window.turnstile.render(turnstileContainerRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: 'dark',
        callback: (token: string) => {
          setTurnstileToken(token)
          setErrorMessage('')
        },
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      })
    }

    if (window.turnstile) {
      renderWidget()
    } else {
      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]'
      )
      if (existingScript) {
        existingScript.addEventListener('load', renderWidget)
      } else {
        const script = document.createElement('script')
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
        script.async = true
        script.defer = true
        script.onload = renderWidget
        document.head.appendChild(script)
      }
    }

    return () => {
      if (turnstileWidgetIdRef.current && window.turnstile) {
        window.turnstile.remove(turnstileWidgetIdRef.current)
        turnstileWidgetIdRef.current = null
      }
    }
  }, [isInView, status])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim()) {
      setStatus('error')
      setErrorMessage('Please fill in both fields.')
      return
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setStatus('error')
      setErrorMessage('Please enter a valid email address.')
      return
    }

    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      setStatus('error')
      setErrorMessage('Please complete the verification challenge.')
      return
    }

    setStatus('submitting')

    try {
      const payload: { name: string; email: string; turnstileToken?: string } = { name, email }
      if (TURNSTILE_SITE_KEY) {
        payload.turnstileToken = turnstileToken
      }

      const res = await fetch('/api/send-resume', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (res.ok && data.success) {
        setStatus('success')
      } else {
        setStatus('error')
        setErrorMessage(data.error || 'Something went wrong. Please try again.')
        if (turnstileWidgetIdRef.current && window.turnstile) {
          window.turnstile.reset(turnstileWidgetIdRef.current)
          setTurnstileToken('')
        }
      }
    } catch (err) {
      console.error(err)
      setStatus('error')
      setErrorMessage('Failed to connect to the server.')
      if (turnstileWidgetIdRef.current && window.turnstile) {
        window.turnstile.reset(turnstileWidgetIdRef.current)
        setTurnstileToken('')
      }
    }
  }

  return (
    <section id="resume" ref={ref} className="relative py-20 sm:py-28 md:py-40 px-5 sm:px-6">
      <div className="max-w-3xl mx-auto text-center">
        {/* kicker */}
        <motion.p
          className="text-sm uppercase tracking-widest text-white/40 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          qualifications & background
        </motion.p>

        {/* title */}
        <motion.h2
          className="text-3xl sm:text-4xl md:text-6xl font-semibold text-white mb-6 md:mb-8"
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
        >
          resume.
        </motion.h2>

        {/* subtitle */}
        <motion.p
          className="text-white/60 text-base sm:text-lg mb-8 md:mb-12 max-w-xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.1 }}
        >
          enter your details to have my spacenaut immediately deliver my latest resume PDF straight to your inbox.
        </motion.p>

        {/* glassmorphic form card */}
        <motion.div
          className="bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8 md:p-12 text-left backdrop-blur-md"
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <AnimatePresence mode="wait">
            {status !== 'success' ? (
              <motion.form
                key="form"
                onSubmit={handleSubmit}
                className="space-y-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div>
                  <label htmlFor="form-name" className="block text-sm font-medium text-white/60 mb-2">
                    Name
                  </label>
                  <input
                    type="text"
                    id="form-name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value)
                      if (status === 'error') setStatus('idle')
                    }}
                    placeholder="your name"
                    disabled={status === 'submitting'}
                    className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-white placeholder-white/20 focus:outline-none focus:border-white/30 transition-colors disabled:opacity-50"
                  />
                </div>

                <div>
                  <label htmlFor="form-email" className="block text-sm font-medium text-white/60 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="form-email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (status === 'error') setStatus('idle')
                    }}
                    placeholder="your email"
                    disabled={status === 'submitting'}
                    className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/10 text-white placeholder-white/20 focus:outline-none focus:border-white/30 transition-colors disabled:opacity-50"
                  />
                </div>

                {TURNSTILE_SITE_KEY && (
                  <div ref={turnstileContainerRef} className="pt-1 overflow-x-auto" />
                )}

                {status === 'error' && (
                  <motion.p
                    className="text-red-400 text-sm"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {errorMessage}
                  </motion.p>
                )}

                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="w-full py-4 bg-white text-black font-semibold rounded-2xl hover:bg-white/90 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {status === 'submitting' ? (
                    <>
                      <span className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      launching spacenaut...
                    </>
                  ) : (
                    'request resume'
                  )}
                </button>
              </motion.form>
            ) : (
              <motion.div
                key="success"
                className="text-center py-8 space-y-4"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              >
                <h3 className="text-2xl md:text-3xl font-semibold text-white">
                  transmission successful!
                </h3>
                <p className="text-white/80 text-lg max-w-md mx-auto leading-relaxed">
                  my spacenaut will reach you on this email with my resume.
                </p>
                <p className="text-white/40 text-sm">
                  ({email})
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}
