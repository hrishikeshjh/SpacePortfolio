'use client'

import { useEffect, useState } from 'react'

export default function CustomCursor() {
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [angle, setAngle] = useState(0)

  useEffect(() => {
    if (window.innerWidth < 768) return

    const move = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY })
    }

    window.addEventListener('mousemove', move)

    const orbit = setInterval(() => {
      setAngle((a) => a + 0.018)
    }, 16)

    return () => {
      window.removeEventListener('mousemove', move)
      clearInterval(orbit)
    }
  }, [])

  // elliptical orbit
  const moonX = Math.cos(angle) * 16
  const moonY = Math.sin(angle) * 9

  return (
    <>
      {/* PLANET (main cursor) */}
      <div
        className="fixed z-[9999] pointer-events-none"
        style={{
          left: pos.x,
          top: pos.y,
          transform: 'translate(-50%, -50%)',
        }}
      >
        <div
          className="w-5 h-5 rounded-full"
          style={{
            background:
              'radial-gradient(circle at 30% 30%, #ffffff, #cfd3ff 60%, #9aa2ff)',
            boxShadow:
              '0 0 12px rgba(155, 165, 255, 0.35)',
          }}
        />

        {/* MOON */}
        <div
          className="absolute left-1/2 top-1/2"
          style={{
            transform: `translate(${moonX}px, ${moonY}px)`,
          }}
        >
          <div
            className="w-2.5 h-2.5 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(168,85,247,0.9), rgba(124,58,237,0.8))',
              boxShadow:
                '0 0 10px rgba(168,85,247,0.9)',
            }}
          />
        </div>
      </div>

      {/* GRAVITY FIELD */}
      <div
        className="fixed z-[1] pointer-events-none"
        style={{
          left: pos.x,
          top: pos.y,
          transform: 'translate(-50%, -50%)',
          width: 160,
          height: 160,
          borderRadius: '50%',
          backdropFilter: 'blur(3px)',
          WebkitBackdropFilter: 'blur(3px)',
          maskImage:
            'radial-gradient(circle, rgba(0,0,0,1) 35%, transparent 75%)',
        }}
      />
    </>
  )
}
