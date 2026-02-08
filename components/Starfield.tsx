'use client'

import { useEffect, useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

interface Star {
  x: number
  y: number
  size: number
  opacity: number
  twinkleSpeed: number
  layer: number
}

export default function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  
  // Smooth but responsive mouse tracking
  const smoothMouseX = useSpring(mouseX, { stiffness: 100, damping: 25 })
  const smoothMouseY = useSpring(mouseY, { stiffness: 100, damping: 25 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas to full viewport
    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    // Generate stars with different sizes and layers for depth
    const stars: Star[] = []
    const starCount = 500

    for (let i = 0; i < starCount; i++) {
      const layer = Math.random() < 0.3 ? 1 : (Math.random() < 0.6 ? 2 : 3)
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: layer === 1 ? Math.random() * 1 + 0.5 : layer === 2 ? Math.random() * 1.5 + 1 : Math.random() * 2 + 1.5,
        opacity: layer === 1 ? Math.random() * 0.3 + 0.2 : layer === 2 ? Math.random() * 0.5 + 0.3 : Math.random() * 0.7 + 0.3,
        twinkleSpeed: Math.random() * 0.02 + 0.01,
        layer: layer
      })
    }

    // Mouse tracking
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX)
      mouseY.set(e.clientY)
    }
    window.addEventListener('mousemove', handleMouseMove)

    // Animation loop
    let time = 0
    let mouseXValue = 0
    let mouseYValue = 0

    const unsubscribeX = smoothMouseX.on('change', (v) => (mouseXValue = v))
    const unsubscribeY = smoothMouseY.on('change', (v) => (mouseYValue = v))

    const animate = () => {
      ctx.fillStyle = '#0a0a0f'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      time += 0.01

      stars.forEach((star) => {
        // Different parallax intensity for each layer
        const parallaxStrength = star.layer === 1 ? 0.002 : star.layer === 2 ? 0.008 : 0.015
        const dx = (mouseXValue - canvas.width / 2) * parallaxStrength
        const dy = (mouseYValue - canvas.height / 2) * parallaxStrength

        let x = star.x + dx
        let y = star.y + dy

        // Wrap stars around edges for seamless parallax
        if (x < 0) x += canvas.width
        if (x > canvas.width) x -= canvas.width
        if (y < 0) y += canvas.height
        if (y > canvas.height) y -= canvas.height

        // Twinkling effect
        const twinkle = Math.sin(time * star.twinkleSpeed * 10) * 0.3 + 0.7
        const opacity = star.opacity * twinkle

        // Distance to mouse for glow effect
        const distanceToMouse = Math.sqrt(
          Math.pow(x - mouseXValue, 2) + Math.pow(y - mouseYValue, 2)
        )
        const glowIntensity = Math.max(0, 1 - distanceToMouse / 250)

        // Draw base star
        ctx.beginPath()
        ctx.arc(x, y, star.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`
        ctx.fill()

        // Add subtle ambient glow
        if (star.layer === 3) {
          ctx.beginPath()
          ctx.arc(x, y, star.size * 2, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(255, 255, 255, ${opacity * 0.15})`
          ctx.fill()
        }

        // Add mouse proximity glow
        if (glowIntensity > 0.1) {
          const glowSize = star.size * (1 + glowIntensity * 5)
          ctx.beginPath()
          ctx.arc(x, y, glowSize, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(147, 51, 234, ${glowIntensity * 0.4})`
          ctx.fill()
          
          // Extra white glow for nearest stars
          ctx.beginPath()
          ctx.arc(x, y, glowSize * 0.6, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(255, 255, 255, ${glowIntensity * 0.3})`
          ctx.fill()
        }
      })

      requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      window.removeEventListener('mousemove', handleMouseMove)
      unsubscribeX()
      unsubscribeY()
    }
  }, [smoothMouseX, smoothMouseY, mouseX, mouseY])

  return (
    <motion.canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full pointer-events-none z-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 2 }}
    />
  )
}
