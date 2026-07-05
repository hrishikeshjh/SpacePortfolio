'use client'

import { useEffect, useRef } from 'react'

export default function BackgroundVideo() {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current
    if (video) {
      // Force muted property in DOM to bypass the React attribute serialization bug
      video.muted = true
      // Attempt autoplay programmatically
      video.play().catch((err) => {
        console.warn('Autoplay blocked by browser policy:', err)
      })
    }
  }, [])

  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden z-[1] pointer-events-none">
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        className="w-full h-full object-cover opacity-45"
      >
        <source src="/An_ultra_realistic_cinematic_j.mp4" type="video/mp4" />
      </video>
      {/* Subtle dark tint overlay to guarantee clear readability of foreground content */}
      <div className="absolute inset-0 bg-[#0a0a0f]/40" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0f] via-transparent to-[#0a0a0f] opacity-60" />
    </div>
  )
}
