'use client'

import { useEffect, useRef } from 'react'

export default function BackgroundVideo() {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Force muted property in DOM to bypass the React attribute serialization bug
    video.muted = true

    const playVideo = () => {
      if (prefersReduced || document.hidden) return
      video.play().catch((err) => {
        console.warn('Autoplay blocked by browser policy:', err)
      })
    }

    if (!prefersReduced) {
      playVideo()
    } else {
      video.pause()
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        video.pause()
      } else {
        playVideo()
      }
    }

    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [])

  return (
    <div
      className="fixed inset-0 w-full h-full overflow-hidden z-[1] pointer-events-none"
      style={{ transform: 'translateZ(0)' }}
    >
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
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
