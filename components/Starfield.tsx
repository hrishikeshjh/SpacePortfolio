'use client'

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

/* ── colour palette: yellow · white only ─────────────── */
const STAR_COLORS = [
  // Yellows
  '255,223,0', '255,240,100', '255,200,50', '255,235,130',
  // Whites
  '255,255,255', '240,240,255', '255,250,245', '220,225,255', '255,255,240',
]

// Quantize alpha into 10% buckets to eliminate thousands of per-frame string allocations
const COLOR_BUCKETS = STAR_COLORS.map((rgb) =>
  Array.from({ length: 11 }, (_, step) => `rgba(${rgb},${(step / 10).toFixed(1)})`)
)

function pickColorIndex() {
  return (Math.random() * STAR_COLORS.length) | 0
}

/* ── types ──────────────────────────────────────────────────────── */
interface Star {
  x: number
  y: number
  z: number
  psx: number
  psy: number
  sz: number
  ci: number
}

/* ── constants ──────────────────────────────────────────────────── */
const MAX_Z = 1200
const SPEED = 1.5
const FOV = 500
const GRAV_R = 140
const GRAV_R2 = GRAV_R * GRAV_R
const ABS_R2 = 100
const FAR_CUT = MAX_Z * 0.7

const NEBULAE = [
  { xf: 0.15, yf: 0.25, r: 300, c: 'rgba(255, 223, 0, 0.006)' },
  { xf: 0.82, yf: 0.65, r: 240, c: 'rgba(255, 255, 255, 0.006)' },
  { xf: 0.5, yf: 0.08, r: 350, c: 'rgba(255, 215, 0, 0.005)' },
]

function targetStarCount(w: number, h: number) {
  return Math.min(900, Math.max(350, Math.round((w * h) / 2200)))
}

/* ── component ──────────────────────────────────────────────────── */
export default function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cvs = ref.current
    if (!cvs) return
    const ctx = cvs.getContext('2d', { alpha: true })
    if (!ctx) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let W = 0
    let H = 0
    let resizeRaf = 0

    // Offscreen cached nebula layer (avoids re-creating radial gradients every frame)
    const nebulaCanvas = document.createElement('canvas')
    const nebulaCtx = nebulaCanvas.getContext('2d')

    const stars: Star[] = []
    const sp = () => Math.max(W, H) * 1.5

    function resetStar(s: Star, randomZ: boolean) {
      const d = sp()
      s.x = (Math.random() - 0.5) * d * 2
      s.y = (Math.random() - 0.5) * d * 2
      s.z = randomZ ? Math.random() * MAX_Z + 1 : MAX_Z + Math.random() * 200
      s.psx = -1
      s.psy = -1
      s.ci = pickColorIndex()
      s.sz = Math.random() * 1.2 + 0.25
    }

    const syncSize = () => {
      W = cvs.width = window.innerWidth
      H = cvs.height = window.innerHeight

      nebulaCanvas.width = W
      nebulaCanvas.height = H
      if (nebulaCtx) {
        nebulaCtx.clearRect(0, 0, W, H)
        for (const n of NEBULAE) {
          const nx = n.xf * W
          const ny = n.yf * H
          const g = nebulaCtx.createRadialGradient(nx, ny, 0, nx, ny, n.r)
          g.addColorStop(0, n.c)
          g.addColorStop(1, 'rgba(0,0,0,0)')
          nebulaCtx.beginPath()
          nebulaCtx.arc(nx, ny, n.r, 0, Math.PI * 2)
          nebulaCtx.fillStyle = g
          nebulaCtx.fill()
        }
      }

      const desired = targetStarCount(W, H)
      while (stars.length < desired) {
        const s: Star = { x: 0, y: 0, z: 0, psx: -1, psy: -1, sz: 0, ci: 0 }
        resetStar(s, true)
        stars.push(s)
      }
      if (stars.length > desired) {
        stars.length = desired
      }
    }

    syncSize()

    const onResize = () => {
      if (resizeRaf) return
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0
        syncSize()
        if (prefersReduced) drawFrame(false)
      })
    }
    window.addEventListener('resize', onResize, { passive: true })

    /* ── mouse ──────────────────────────────────────────────────── */
    let mx = W / 2
    let my = H / 2
    let smx = W / 2
    let smy = H / 2
    const onMouseMove = (e: MouseEvent) => {
      mx = e.clientX
      my = e.clientY
    }
    if (!prefersReduced) {
      window.addEventListener('mousemove', onMouseMove, { passive: true })
    }

    let raf = 0
    let paused = document.hidden

    /* ═══════════════════════  RENDER  ════════════════════════════ */
    const drawFrame = (advance: boolean) => {
      ctx.clearRect(0, 0, W, H)

      // Stamp pre-rendered nebulae in a single blit
      ctx.drawImage(nebulaCanvas, 0, 0)

      if (advance) {
        smx += (mx - smx) * 0.08
        smy += (my - smy) * 0.08
      }
      const vpx = W / 2 + (smx - W / 2) * 0.2
      const vpy = H / 2 + (smy - H / 2) * 0.2

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i]
        if (advance) {
          s.z -= SPEED
          if (s.z <= 1) {
            resetStar(s, false)
            continue
          }
        }

        const k = FOV / s.z
        const sx = s.x * k + vpx
        const sy = s.y * k + vpy

        if ((sx < -50 || sx > W + 50 || sy < -50 || sy > H + 50) && s.z > MAX_Z * 0.2) {
          if (advance) resetStar(s, false)
          continue
        }

        const df = 1 - s.z / MAX_Z
        const bucket = COLOR_BUCKETS[s.ci]

        if (s.z > FAR_CUT) {
          const step = Math.min(5, Math.max(1, (df * 13) | 0))
          ctx.fillStyle = bucket[step]
          ctx.fillRect(sx | 0, sy | 0, 1, 1)
        } else {
          const op = Math.min(0.9, df * 1.5 + 0.1)
          const r = Math.max(0.3, s.sz * df * 2.2)

          if (advance && s.z < MAX_Z * 0.4) {
            const dx = smx - sx
            const dy = smy - sy
            const dSq = dx * dx + dy * dy
            if (dSq < GRAV_R2 && dSq > 0) {
              const d = Math.sqrt(dSq)
              const t = 1 - d / GRAV_R
              const f = 0.25 * t * t * df
              const inv = (f * (s.z / FOV)) / d
              s.x += dx * inv
              s.y += dy * inv
            }
            if (dSq < ABS_R2) {
              resetStar(s, false)
              continue
            }
          }

          if (advance && s.psx > 0) {
            const tx = sx - s.psx
            const ty = sy - s.psy
            const tlSq = tx * tx + ty * ty
            if (tlSq > 0.16 && tlSq < 22500) {
              const to = Math.min(op * 0.4, df * 0.3)
              const tStep = Math.min(10, Math.max(1, Math.round(to * 10)))
              ctx.strokeStyle = bucket[tStep]
              ctx.lineWidth = Math.max(0.2, r * 0.4)
              ctx.beginPath()
              ctx.moveTo(s.psx, s.psy)
              ctx.lineTo(sx, sy)
              ctx.stroke()
            }
          }

          const step = Math.min(9, Math.max(1, Math.round(op * 10)))
          ctx.fillStyle = bucket[step]
          if (r < 1.2) {
            const d = r * 1.8
            ctx.fillRect(sx - r, sy - r, d, d)
          } else {
            ctx.beginPath()
            ctx.arc(sx, sy, r, 0, Math.PI * 2)
            ctx.fill()
          }

          s.psx = sx
          s.psy = sy
        }
      }
    }

    const loop = () => {
      if (paused) return
      drawFrame(true)
      raf = requestAnimationFrame(loop)
    }

    const onVisibilityChange = () => {
      paused = document.hidden
      if (paused) {
        cancelAnimationFrame(raf)
        raf = 0
      } else if (!prefersReduced && !raf) {
        raf = requestAnimationFrame(loop)
      }
    }

    if (prefersReduced) {
      drawFrame(false)
    } else {
      document.addEventListener('visibilitychange', onVisibilityChange)
      if (!paused) {
        raf = requestAnimationFrame(loop)
      }
    }

    return () => {
      cancelAnimationFrame(raf)
      if (resizeRaf) cancelAnimationFrame(resizeRaf)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])

  return (
    <motion.canvas
      ref={ref}
      aria-hidden="true"
      className="fixed top-0 left-0 w-full h-full pointer-events-none z-[2]"
      style={{ transform: 'translateZ(0)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.5 }}
    />
  )
}
