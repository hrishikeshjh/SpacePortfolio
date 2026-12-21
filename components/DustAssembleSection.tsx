'use client'

import { motion, useInView } from 'framer-motion'
import { ReactNode, useCallback, useEffect, useRef, useState } from 'react'

interface DustParticle {
  x: number
  y: number
  vy: number
  vx: number
  size: number
  delay: number
  duration: number
  alpha: number
}

// Deterministic pseudo-random helper so particles never cause hydration mismatches
function seeded(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123
  return x - Math.floor(x)
}

function DustBurstCanvas({ onComplete }: { onComplete: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      onComplete()
      return
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      onComplete()
      return
    }

    const parent = canvas.parentElement
    const width = parent?.clientWidth || window.innerWidth
    const height = Math.min(parent?.clientHeight || 600, window.innerHeight * 1.5)
    canvas.width = width
    canvas.height = height

    const count = 64
    const particles: DustParticle[] = Array.from({ length: count }, (_, i) => ({
      x: seeded(i + 1) * width,
      y: seeded(i + 101) * height,
      vx: (seeded(i + 201) - 0.5) * 18,
      vy: -(45 + seeded(i + 301) * 75),
      size: seeded(i + 401) > 0.7 ? 3 : 2,
      delay: seeded(i + 501) * 0.35,
      duration: 1.0 + seeded(i + 601) * 0.55,
      alpha: 0.25 + seeded(i + 701) * 0.35,
    }))

    const maxDuration = 1.9
    let rafId = 0
    const start = performance.now()

    const render = (now: number) => {
      const elapsed = (now - start) / 1000
      ctx.clearRect(0, 0, width, height)

      let anyActive = false
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        const t = elapsed - p.delay
        if (t < 0) {
          anyActive = true
          continue
        }
        if (t >= p.duration) continue
        anyActive = true

        const progress = t / p.duration
        const eased = 1 - Math.pow(1 - progress, 3)
        const opacity = Math.sin(progress * Math.PI) * p.alpha
        const px = p.x + p.vx * eased
        const py = p.y + p.vy * eased

        ctx.fillStyle = `rgba(255,255,255,${opacity.toFixed(2)})`
        ctx.fillRect(px, py, p.size, p.size)
      }

      if (anyActive && elapsed < maxDuration) {
        rafId = requestAnimationFrame(render)
      } else {
        ctx.clearRect(0, 0, width, height)
        onComplete()
      }
    }

    rafId = requestAnimationFrame(render)
    return () => cancelAnimationFrame(rafId)
  }, [onComplete])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  )
}

export default function DustAssembleSection({
  children,
  intrinsicHeight = 700,
}: {
  children: ReactNode
  intrinsicHeight?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, {
    once: true,
    amount: 'some',
    margin: '0px 0px -60px 0px',
  })
  const [dustDone, setDustDone] = useState(false)
  const handleDustComplete = useCallback(() => setDustDone(true), [])

  return (
    <div
      ref={ref}
      className="relative overflow-x-clip"
      style={{
        contentVisibility: 'auto',
        containIntrinsicSize: `auto ${intrinsicHeight}px`,
      }}
    >
      {/* Lazily mount one lightweight canvas only during reveal, then unmount */}
      {isInView && !dustDone && (
        <DustBurstCanvas onComplete={handleDustComplete} />
      )}

      {/* GPU-composited reveal (transform + opacity only, no full-section blur filter) */}
      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.985 }}
        animate={isInView ? { opacity: 1, y: 0, scale: 1 } : undefined}
        transition={{
          duration: 0.65,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {children}
      </motion.div>
    </div>
  )
}
