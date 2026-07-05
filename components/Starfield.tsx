'use client'

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

/* ── colour palette: yellow · white only ─────────────── */
const STAR_COLORS = [
  // Yellows
  { r: 255, g: 223, b: 0 },   { r: 255, g: 240, b: 100 },
  { r: 255, g: 200, b: 50 },  { r: 255, g: 235, b: 130 },
  // Whites
  { r: 255, g: 255, b: 255 }, { r: 240, g: 240, b: 255 },
  { r: 255, g: 250, b: 245 }, { r: 220, g: 225, b: 255 },
  { r: 255, g: 255, b: 240 },
]

function pickStar() {
  return STAR_COLORS[(Math.random() * STAR_COLORS.length) | 0]
}

/* ── types ──────────────────────────────────────────────────────── */
interface Star {
  x: number; y: number; z: number
  psx: number; psy: number
  sz: number
  cr: number; cg: number; cb: number
}

/* ── constants ──────────────────────────────────────────────────── */
const MAX_Z      = 1200
const SPEED      = 1.5
const FOV        = 500
const STARS      = 2000 // Optimized density to eliminate scroll lag and render stutter
const GRAV_R     = 140
const ABS_R      = 10
const FAR_CUT    = MAX_Z * 0.7

/* ── component ──────────────────────────────────────────────────── */
export default function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cvs = ref.current
    if (!cvs) return
    const ctx = cvs.getContext('2d') // Support alpha for transparent background video
    if (!ctx) return

    let W = 0, H = 0
    const resize = () => { W = cvs.width = window.innerWidth; H = cvs.height = window.innerHeight }
    resize()
    window.addEventListener('resize', resize)
    const sp = () => Math.max(W, H) * 1.5

    /* ── star helpers ───────────────────────────────────────────── */
    function sStar(s: Star, rz: boolean) {
      const d = sp()
      s.x = (Math.random() - 0.5) * d * 2
      s.y = (Math.random() - 0.5) * d * 2
      s.z = rz ? Math.random() * MAX_Z + 1 : MAX_Z + Math.random() * 200
      s.psx = -1; s.psy = -1
      const c = pickStar(); s.cr = c.r; s.cg = c.g; s.cb = c.b
      s.sz = Math.random() * 1.2 + 0.25
    }
    const stars: Star[] = []
    for (let i = 0; i < STARS; i++) {
      const s: Star = { x: 0, y: 0, z: 0, psx: -1, psy: -1, sz: 0, cr: 255, cg: 255, cb: 255 }
      sStar(s, true); stars.push(s)
    }

    /* ── mouse ──────────────────────────────────────────────────── */
    let mx = W / 2, my = H / 2, smx = W / 2, smy = H / 2
    const onM = (e: MouseEvent) => { mx = e.clientX; my = e.clientY }
    window.addEventListener('mousemove', onM)

    /* ── nebulae (optimized to be very simple, statically layered) ──── */
    const neb = [
      { xf: .15, yf: .25, r: 300, c: 'rgba(255, 223, 0, 0.005)' }, // Blended with yellow theme
      { xf: .82, yf: .65, r: 240, c: 'rgba(255, 255, 255, 0.005)' }, // Blended with white theme
      { xf: .50, yf: .08, r: 350, c: 'rgba(255, 215, 0, 0.004)' },
    ]

    let raf = 0

    /* ═══════════════════════  RENDER  ════════════════════════════ */
    const draw = () => {
      // Clear canvas transparently so the background video shows through
      ctx.clearRect(0, 0, W, H)

      // Mouse steering interpolation
      smx += (mx - smx) * 0.08; smy += (my - smy) * 0.08
      const vpx = W / 2 + (smx - W / 2) * 0.2
      const vpy = H / 2 + (smy - H / 2) * 0.2

      /* Nebulae static drawing */
      for (const n of neb) {
        const nx = n.xf * W
        const ny = n.yf * H
        const g = ctx.createRadialGradient(nx, ny, 0, nx, ny, n.r)
        g.addColorStop(0, n.c)
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.beginPath(); ctx.arc(nx, ny, n.r, 0, 6.28)
        ctx.fillStyle = g; ctx.fill()
      }

      /* ── STARS ─────────────────────────────────────────────────── */
      for (const s of stars) {
        s.z -= SPEED
        if (s.z <= 1) { sStar(s, false); continue }
        const k = FOV / s.z
        const sx = s.x * k + vpx, sy = s.y * k + vpy
        if ((sx < -50 || sx > W + 50 || sy < -50 || sy > H + 50) && s.z > MAX_Z * 0.2) {
          sStar(s, false); continue
        }

        const df = 1 - s.z / MAX_Z

        if (s.z > FAR_CUT) {
          /* FAR: single pixel */
          const op = Math.min(0.5, df * 1.3)
          ctx.fillStyle = `rgba(${s.cr},${s.cg},${s.cb},${op})`
          ctx.fillRect(sx | 0, sy | 0, 1, 1)
        } else {
          /* NEAR/MID: clean circles and motion trails */
          const op = Math.min(0.9, df * 1.5 + 0.1)
          const r = Math.max(0.3, s.sz * df * 2.2)

          // Cursor attraction calculation (only for closer stars for performance)
          if (s.z < MAX_Z * 0.4) {
            const dx = smx - sx, dy = smy - sy
            const dSq = dx * dx + dy * dy
            const gravR2 = GRAV_R * GRAV_R
            if (dSq < gravR2 && dSq > 0) {
              const d = Math.sqrt(dSq)
              const f = 0.25 * ((1 - d / GRAV_R) ** 2) * df
              s.x += (dx / d) * f * (s.z / FOV)
              s.y += (dy / d) * f * (s.z / FOV)
            }
            if (dSq < ABS_R * ABS_R) { sStar(s, false); continue }
          }

          // Render motion trails
          if (s.psx > 0) {
            const tx = sx - s.psx, ty = sy - s.psy
            const tlSq = tx * tx + ty * ty
            if (tlSq > 0.16 && tlSq < 22500) { // 0.4^2 and 150^2
              const tl = Math.sqrt(tlSq)
              const to = Math.min(op * 0.4, df * 0.3)
              ctx.strokeStyle = `rgba(${s.cr},${s.cg},${s.cb},${to})`
              ctx.lineWidth = Math.max(0.2, r * 0.4)
              ctx.beginPath(); ctx.moveTo(s.psx, s.psy); ctx.lineTo(sx, sy)
              ctx.stroke()
            }
          }

          ctx.fillStyle = `rgba(${s.cr},${s.cg},${s.cb},${op})`
          ctx.beginPath(); ctx.arc(sx, sy, r, 0, 6.28); ctx.fill()

          s.psx = sx; s.psy = sy
        }
      }

      raf = requestAnimationFrame(draw)
    }

    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onM)
    }
  }, [])

  return (
    <motion.canvas
      ref={ref}
      className="fixed top-0 left-0 w-full h-full pointer-events-none z-[2]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 2 }}
    />
  )
}
