'use client'

/**
 * Advanced Three.js Starfield Component (Optional Enhancement)
 * 
 * This is a more advanced version using Three.js for 3D star effects.
 * To use this instead of the Canvas starfield:
 * 
 * 1. Install Three.js:
 *    npm install three @types/three
 * 
 * 2. Replace the Starfield import in app/page.tsx with:
 *    import Starfield from '@/components/StarfieldThree'
 * 
 * This version provides:
 * - True 3D star movement
 * - Depth perception
 * - Better performance for large star counts
 * - More realistic space effect
 */

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

export default function StarfieldThree() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Uncomment and implement when Three.js is installed
    /*
    import('three').then(THREE => {
      if (!containerRef.current) return

      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
      )
      camera.position.z = 5

      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
      renderer.setSize(window.innerWidth, window.innerHeight)
      renderer.setPixelRatio(window.devicePixelRatio)
      containerRef.current.appendChild(renderer.domElement)

      // Create stars
      const starsGeometry = new THREE.BufferGeometry()
      const starsMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.02,
        transparent: true,
        opacity: 0.8,
      })

      const starsVertices = []
      for (let i = 0; i < 5000; i++) {
        const x = (Math.random() - 0.5) * 20
        const y = (Math.random() - 0.5) * 20
        const z = (Math.random() - 0.5) * 20
        starsVertices.push(x, y, z)
      }

      starsGeometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(starsVertices, 3)
      )

      const stars = new THREE.Points(starsGeometry, starsMaterial)
      scene.add(stars)

      // Mouse movement
      let mouseX = 0
      let mouseY = 0
      const handleMouseMove = (event: MouseEvent) => {
        mouseX = (event.clientX / window.innerWidth) * 2 - 1
        mouseY = -(event.clientY / window.innerHeight) * 2 + 1
      }
      window.addEventListener('mousemove', handleMouseMove)

      // Animation loop
      const animate = () => {
        requestAnimationFrame(animate)
        
        stars.rotation.x += 0.0001
        stars.rotation.y += 0.0001
        
        camera.position.x += (mouseX * 0.5 - camera.position.x) * 0.05
        camera.position.y += (mouseY * 0.5 - camera.position.y) * 0.05
        
        renderer.render(scene, camera)
      }
      animate()

      // Resize handler
      const handleResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight
        camera.updateProjectionMatrix()
        renderer.setSize(window.innerWidth, window.innerHeight)
      }
      window.addEventListener('resize', handleResize)

      return () => {
        window.removeEventListener('mousemove', handleMouseMove)
        window.removeEventListener('resize', handleResize)
        containerRef.current?.removeChild(renderer.domElement)
      }
    })
    */
  }, [])

  return (
    <motion.div
      ref={containerRef}
      className="fixed top-0 left-0 w-full h-full pointer-events-none z-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 2 }}
    />
  )
}
