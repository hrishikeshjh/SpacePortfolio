'use client'

import { useEffect, useRef, useState } from 'react'

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false)
  const planetRef = useRef<HTMLDivElement>(null)
  const moonRef = useRef<HTMLDivElement>(null)
  const fieldRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const canUseCursor =
      window.innerWidth >= 768 &&
      window.matchMedia('(pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!canUseCursor) return
    setEnabled(true)
  }, [])

  useEffect(() => {
    if (!enabled) return

    let x = -200
    let y = -200
    let angle = 0
    let visible = false
    let raf = 0
    let paused = document.hidden

    const updateTransforms = () => {
      if (planetRef.current) {
        planetRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
        planetRef.current.style.opacity = visible ? '1' : '0'
      }
      if (fieldRef.current) {
        fieldRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
        fieldRef.current.style.opacity = visible ? '1' : '0'
      }
      if (moonRef.current) {
        const moonX = Math.cos(angle) * 16
        const moonY = Math.sin(angle) * 9
        moonRef.current.style.transform = `translate3d(${moonX}px, ${moonY}px, 0)`
      }
    }

    const tick = () => {
      if (paused) return
      angle += 0.02
      updateTransforms()
      raf = requestAnimationFrame(tick)
    }

    const onMove = (e: MouseEvent) => {
      x = e.clientX
      y = e.clientY
      visible = true
      if (!raf && !paused) {
        raf = requestAnimationFrame(tick)
      }
    }

    const onLeave = () => {
      visible = false
      cancelAnimationFrame(raf)
      raf = 0
      updateTransforms()
    }

    const onVisibilityChange = () => {
      paused = document.hidden
      if (paused) {
        cancelAnimationFrame(raf)
        raf = 0
      } else if (visible && !raf) {
        raf = requestAnimationFrame(tick)
      }
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseleave', onLeave)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <>
      {/* PLANET (main cursor) */}
      <div
        ref={planetRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[9999] pointer-events-none opacity-0"
        style={{ willChange: 'transform', transition: 'opacity 0.2s ease' }}
      >
        <div
          className="w-5 h-5 rounded-full"
          style={{
            background:
              'radial-gradient(circle at 30% 30%, #ffffff, #cfd3ff 60%, #9aa2ff)',
            boxShadow: '0 0 12px rgba(155, 165, 255, 0.35)',
          }}
        />

        {/* MOON */}
        <div
          ref={moonRef}
          className="absolute left-1/2 top-1/2"
          style={{ willChange: 'transform' }}
        >
          <div
            className="w-2.5 h-2.5 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(168,85,247,0.9), rgba(124,58,237,0.8))',
              boxShadow: '0 0 10px rgba(168,85,247,0.9)',
            }}
          />
        </div>
      </div>

      {/* GRAVITY FIELD (compositor-friendly radial glow instead of moving backdrop-filter blur) */}
      <div
        ref={fieldRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[3] pointer-events-none opacity-0"
        style={{
          width: 160,
          height: 160,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(155,165,255,0.08) 0%, rgba(124,58,237,0.04) 40%, transparent 72%)',
          willChange: 'transform',
          transition: 'opacity 0.2s ease',
        }}
      />
    </>
  )
}
