import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from '../hooks/useReducedMotion'

/**
 * Ambient GPU-accelerated Three.js WebGL backdrop representing the AI Battle Arena:
 * - Indigo/violet energy particles (Solution 1) on the left
 * - Cyan/emerald energy particles (Solution 2) on the right
 * - Subtle undulating wireframe wave horizon that shifts toward solar amber while judging
 */
export default function ArenaBackdrop({ stage = 'idle' }) {
  const containerRef = useRef(null)
  const stageRef = useRef(stage)
  const reducedMotion = useReducedMotion()
  const [webglFailed, setWebglFailed] = useState(false)

  useEffect(() => {
    stageRef.current = stage
  }, [stage])

  useEffect(() => {
    if (reducedMotion) return undefined
    const container = containerRef.current
    if (!container) return undefined

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      })
    } catch {
      setWebglFailed(true)
      return undefined
    }

    const width = container.clientWidth || window.innerWidth
    const height = container.clientHeight || window.innerHeight
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setClearColor(0x000000, 0)
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 120)
    camera.position.set(0, 3.2, 22)

    // Dual-faction particle constellation
    const particleCount = 190
    const positions = new Float32Array(particleCount * 3)
    const colors = new Float32Array(particleCount * 3)
    const baseColors = new Float32Array(particleCount * 3)

    const sol1Color = new THREE.Color('#818cf8') // indigo
    const sol1Alt = new THREE.Color('#a78bfa') // violet
    const sol2Color = new THREE.Color('#22d3ee') // cyan
    const sol2Alt = new THREE.Color('#34d399') // emerald
    const judgeColor = new THREE.Color('#fbbf24') // amber

    for (let i = 0; i < particleCount; i += 1) {
      const i3 = i * 3
      const x = (Math.random() - 0.5) * 44
      const y = (Math.random() - 0.5) * 24
      const z = (Math.random() - 0.5) * 22 - 4

      positions[i3] = x
      positions[i3 + 1] = y
      positions[i3 + 2] = z

      const blend = Math.max(0, Math.min(1, (x + 18) / 36))
      const leftTint = Math.random() > 0.45 ? sol1Color : sol1Alt
      const rightTint = Math.random() > 0.45 ? sol2Color : sol2Alt
      const c = new THREE.Color().lerpColors(leftTint, rightTint, blend)

      colors[i3] = c.r
      colors[i3 + 1] = c.g
      colors[i3 + 2] = c.b
      baseColors[i3] = c.r
      baseColors[i3 + 1] = c.g
      baseColors[i3 + 2] = c.b
    }

    const particlesGeometry = new THREE.BufferGeometry()
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const particlesMaterial = new THREE.PointsMaterial({
      size: 0.22,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    const particleField = new THREE.Points(particlesGeometry, particlesMaterial)
    scene.add(particleField)

    // Subtle undulating wireframe horizon mesh
    const planeGeometry = new THREE.PlaneGeometry(52, 22, 34, 14)
    planeGeometry.rotateX(-Math.PI / 2.25)
    const planePositionAttr = planeGeometry.attributes.position
    const baseZ = new Float32Array(planePositionAttr.count)
    const baseY = new Float32Array(planePositionAttr.count)
    for (let i = 0; i < planePositionAttr.count; i += 1) {
      baseY[i] = planePositionAttr.getY(i)
      baseZ[i] = planePositionAttr.getZ(i)
    }

    const planeMaterial = new THREE.MeshBasicMaterial({
      color: 0x6366f1,
      wireframe: true,
      transparent: true,
      opacity: 0.085,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    const waveMesh = new THREE.Mesh(planeGeometry, planeMaterial)
    waveMesh.position.set(0, -6.5, -6)
    scene.add(waveMesh)

    const targetPointer = { x: 0, y: 0 }
    const currentPointer = { x: 0, y: 0 }

    const handlePointerMove = (event) => {
      targetPointer.x = (event.clientX / window.innerWidth - 0.5) * 2
      targetPointer.y = (event.clientY / window.innerHeight - 0.5) * 2
    }

    const handleResize = () => {
      const nextWidth = container.clientWidth || window.innerWidth
      const nextHeight = container.clientHeight || window.innerHeight
      camera.aspect = nextWidth / nextHeight
      camera.updateProjectionMatrix()
      renderer.setSize(nextWidth, nextHeight)
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('resize', handleResize)

    const clock = new THREE.Clock()
    const tempColor = new THREE.Color()
    const idleWaveColor = new THREE.Color('#6366f1')
    const genWaveColor = new THREE.Color('#22d3ee')
    let frameId = 0

    const animate = () => {
      frameId = window.requestAnimationFrame(animate)
      if (document.hidden) return

      const elapsed = clock.getElapsedTime()
      const currentStage = stageRef.current
      const speedMult = currentStage === 'idle' ? 1 : currentStage === 'generating' ? 1.85 : 1.45

      currentPointer.x += (targetPointer.x - currentPointer.x) * 0.04
      currentPointer.y += (targetPointer.y - currentPointer.y) * 0.04

      // Camera gentle parallax
      camera.position.x = currentPointer.x * 1.4
      camera.position.y = 3.2 - currentPointer.y * 0.85
      camera.lookAt(0, -1, -4)

      // Particle field rotation & subtle amber pulse when judging
      particleField.rotation.y = elapsed * 0.03 * speedMult + currentPointer.x * 0.08
      particleField.rotation.x = Math.sin(elapsed * 0.08) * 0.04

      const colorAttr = particlesGeometry.attributes.color
      const judgeMix =
        currentStage === 'judging'
          ? 0.45 + Math.sin(elapsed * 3.5) * 0.15
          : currentStage === 'generating'
            ? 0.12
            : 0

      for (let i = 0; i < particleCount; i += 1) {
        const i3 = i * 3
        tempColor.setRGB(baseColors[i3], baseColors[i3 + 1], baseColors[i3 + 2])
        if (judgeMix > 0) {
          tempColor.lerp(judgeColor, judgeMix)
        }
        colorAttr.setXYZ(i, tempColor.r, tempColor.g, tempColor.b)
      }
      colorAttr.needsUpdate = true

      // Wave mesh undulation
      for (let i = 0; i < planePositionAttr.count; i += 1) {
        const x = planePositionAttr.getX(i)
        const z = baseZ[i]
        const wave =
          Math.sin(x * 0.22 + elapsed * 0.65 * speedMult) * 0.55 +
          Math.cos(z * 0.28 + elapsed * 0.5 * speedMult) * 0.45
        planePositionAttr.setY(i, baseY[i] + wave)
      }
      planePositionAttr.needsUpdate = true

      const targetWaveColor =
        currentStage === 'judging'
          ? judgeColor
          : currentStage === 'generating'
            ? genWaveColor
            : idleWaveColor
      planeMaterial.color.lerp(targetWaveColor, 0.04)
      planeMaterial.opacity = currentStage === 'idle' ? 0.075 : 0.125

      renderer.render(scene, camera)
    }

    animate()

    return () => {
      window.cancelAnimationFrame(frameId)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('resize', handleResize)
      particlesGeometry.dispose()
      particlesMaterial.dispose()
      planeGeometry.dispose()
      planeMaterial.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [reducedMotion])

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-arena-bg"
      aria-hidden="true"
    >
      {/* Rich CSS-free Tailwind radial lighting auras */}
      <div className="absolute -top-40 -left-32 h-[540px] w-[540px] rounded-full bg-indigo-600/20 blur-[120px]" />
      <div className="absolute top-24 -right-32 h-[520px] w-[520px] rounded-full bg-cyan-500/15 blur-[120px]" />
      <div
        className={`absolute -bottom-48 left-1/2 h-[480px] w-[680px] -translate-x-1/2 rounded-full blur-[130px] transition-colors duration-700 ${
          stage === 'judging' ? 'bg-amber-500/20' : 'bg-violet-600/12'
        }`}
      />

      {/* Interactive Three.js WebGL layer */}
      {!webglFailed && !reducedMotion && (
        <div ref={containerRef} className="absolute inset-0 h-full w-full opacity-90" />
      )}

      {/* Subtle vignette keeping foreground text crisp */}
      <div className="absolute inset-0 bg-gradient-to-b from-arena-bg/35 via-transparent to-arena-bg/80" />
    </div>
  )
}
