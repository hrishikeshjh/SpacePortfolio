# GSAP Scroll Animation Presets

## Installation

To use GSAP instead of Framer Motion for scroll animations:

```bash
npm install gsap
```

## Basic Setup

```typescript
'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function Component() {
  const ref = useRef(null)

  useEffect(() => {
    // Your animations here
  }, [])

  return <div ref={ref}>Content</div>
}
```

## Preset 1: Fade In on Scroll

```typescript
useEffect(() => {
  gsap.from(ref.current, {
    opacity: 0,
    y: 50,
    duration: 1,
    scrollTrigger: {
      trigger: ref.current,
      start: 'top 80%',
      end: 'top 20%',
      scrub: 1,
    },
  })
}, [])
```

## Preset 2: Stagger Animation

```typescript
useEffect(() => {
  gsap.from('.item', {
    opacity: 0,
    y: 30,
    duration: 0.8,
    stagger: 0.2,
    scrollTrigger: {
      trigger: ref.current,
      start: 'top 80%',
    },
  })
}, [])
```

## Preset 3: Parallax Effect

```typescript
useEffect(() => {
  gsap.to(ref.current, {
    y: -100,
    ease: 'none',
    scrollTrigger: {
      trigger: ref.current,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
    },
  })
}, [])
```

## Preset 4: Reveal Text

```typescript
useEffect(() => {
  gsap.from('.text-line', {
    y: 100,
    opacity: 0,
    duration: 1,
    stagger: 0.1,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: ref.current,
      start: 'top 80%',
    },
  })
}, [])
```

## Preset 5: Scale on Scroll

```typescript
useEffect(() => {
  gsap.from(ref.current, {
    scale: 0.8,
    opacity: 0,
    duration: 1,
    scrollTrigger: {
      trigger: ref.current,
      start: 'top 80%',
      end: 'top 20%',
      scrub: 1,
    },
  })
}, [])
```

## Preset 6: Horizontal Scroll Gallery

```typescript
useEffect(() => {
  const sections = gsap.utils.toArray('.panel')
  
  gsap.to(sections, {
    xPercent: -100 * (sections.length - 1),
    ease: 'none',
    scrollTrigger: {
      trigger: ref.current,
      pin: true,
      scrub: 1,
      snap: 1 / (sections.length - 1),
      end: () => '+=' + ref.current.offsetWidth,
    },
  })
}, [])
```

## Preset 7: Pin Section

```typescript
useEffect(() => {
  ScrollTrigger.create({
    trigger: ref.current,
    start: 'top top',
    end: 'bottom bottom',
    pin: '.pinned-element',
    pinSpacing: false,
  })
}, [])
```

## Preset 8: Counter Animation

```typescript
useEffect(() => {
  const counter = { value: 0 }
  
  gsap.to(counter, {
    value: 100,
    duration: 2,
    onUpdate: () => {
      document.querySelector('.counter').textContent = Math.round(counter.value)
    },
    scrollTrigger: {
      trigger: ref.current,
      start: 'top 80%',
    },
  })
}, [])
```

## Smooth Scroll Setup (Locomotive Scroll Alternative)

```typescript
import { gsap } from 'gsap'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger, ScrollSmoother)

useEffect(() => {
  const smoother = ScrollSmoother.create({
    smooth: 1.5,
    effects: true,
    smoothTouch: 0.1,
  })

  return () => smoother.kill()
}, [])
```

## Performance Tips

1. **Use will-change sparingly**
   ```css
   .animated-element {
     will-change: transform, opacity;
   }
   ```

2. **Batch animations**
   ```typescript
   gsap.set('.batch-items', { opacity: 0, y: 50 })
   
   ScrollTrigger.batch('.batch-items', {
     onEnter: batch => gsap.to(batch, { opacity: 1, y: 0, stagger: 0.15 }),
     start: 'top 80%',
   })
   ```

3. **Kill animations on cleanup**
   ```typescript
   useEffect(() => {
     const ctx = gsap.context(() => {
       // animations
     })
     
     return () => ctx.revert()
   }, [])
   ```

## Integration with Portfolio

Replace Framer Motion animations in any component with GSAP:

1. Import GSAP
2. Create refs for animated elements
3. Add useEffect with GSAP animations
4. Use ScrollTrigger for scroll-based animations

Example: Replacing Hero animation:

```typescript
'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

export default function Hero() {
  const titleRef = useRef(null)
  const subtitleRef = useRef(null)
  const buttonsRef = useRef(null)

  useEffect(() => {
    const tl = gsap.timeline()
    
    tl.from(titleRef.current, {
      y: 100,
      opacity: 0,
      duration: 1.2,
      ease: 'power3.out',
    })
    .from(subtitleRef.current, {
      y: 50,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
    }, '-=0.8')
    .from(buttonsRef.current, {
      y: 30,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
    }, '-=0.6')
  }, [])

  return (
    <div>
      <h1 ref={titleRef}>Hrishikesh Jha</h1>
      <p ref={subtitleRef}>Full Stack Developer</p>
      <div ref={buttonsRef}>Buttons</div>
    </div>
  )
}
```
