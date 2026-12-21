'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import styles from './LoadingScreen.module.css'

const LOADING_DURATION_MS = 7800
const REDUCED_MOTION_DURATION_MS = 600
const FADE_OUT_MS = 600

export default function LoadingScreen() {
  const [exiting, setExiting] = useState(false)
  const [done, setDone] = useState(false)

  const finishedRef = useRef(false)
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const removeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const prevOverflowRef = useRef('')

  const finish = useCallback(() => {
    if (finishedRef.current) return
    finishedRef.current = true
    if (exitTimerRef.current) {
      clearTimeout(exitTimerRef.current)
      exitTimerRef.current = null
    }
    setExiting(true)
    document.body.style.overflow = prevOverflowRef.current
    removeTimerRef.current = setTimeout(() => setDone(true), FADE_OUT_MS)
  }, [])

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const duration = prefersReduced ? REDUCED_MOTION_DURATION_MS : LOADING_DURATION_MS

    prevOverflowRef.current = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    exitTimerRef.current = setTimeout(finish, duration)

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish()
    }

    window.addEventListener('keydown', onKeyDown)

    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current)
      if (removeTimerRef.current) clearTimeout(removeTimerRef.current)
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prevOverflowRef.current
    }
  }, [finish])

  if (done) return null

  const nodes = [
    styles.n1,
    styles.n2,
    styles.n3,
    styles.n4,
    styles.n5,
    styles.n6,
    styles.n7,
    styles.n8,
  ]

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading"
      onClick={finish}
      className={`${styles.overlay} ${exiting ? styles.overlayExit : ''}`}
    >
      <div className={styles.animationWrapper}>
        {/* 0s - 3s: Linear slider rail and target circles */}
        <div className={styles.phaseSlider}>
          <div className={styles.sliderTrack} />
          <div className={`${styles.sliderEndpoint} ${styles.endpointLeft}`} />
          <div className={`${styles.sliderEndpoint} ${styles.endpointRight}`} />
          <div className={styles.sliderTargetRings} />
          <div className={styles.sliderOrb} />
        </div>

        {/* 3s - 8s: Radial radar, rotating arm, and glowing node array */}
        <div className={styles.phaseRadar}>
          <div className={styles.radarCenterOrb} />
          <div className={styles.radarScannerArm} />
          {nodes.map((nodeClass, i) => (
            <div key={i} className={`${styles.radarNode} ${nodeClass}`} />
          ))}
        </div>
      </div>
    </div>
  )
}
