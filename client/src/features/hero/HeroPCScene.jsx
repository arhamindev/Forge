import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { MathUtils, Vector3 } from 'three'
import {
  HERO_CAMERA,
  HERO_TIMELINE,
  getHeroLabelOffsets,
  getHeroLayout,
} from './heroConfig.js'

const clamp01 = (value) => Math.min(1, Math.max(0, value))
const smoothstep = (min, max, value) => {
  const x = clamp01((value - min) / (max - min))
  return x * x * (3 - 2 * x)
}
const easeOutCubic = (value) => 1 - Math.pow(1 - clamp01(value), 3)
const easeInOutCubic = (value) => {
  const x = clamp01(value)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

function applyExplodedMotion(group, motion, progress) {
  group.position.copy(motion.normal).add(motion.explode).addScaledVector(motion.extra, 1 - progress)
}

export function HeroSceneContent({ assembly, quality, interactive, stageRef, labelRefs, onReady, onContextLost }) {
  const { camera, size, gl, scene } = useThree()
  const timeRef = useRef(0)
  const startedRef = useRef(false)
  const pointerTarget = useRef({ x: 0, y: 0 })
  const pointerCurrent = useRef({ x: 0, y: 0 })

  const ambientRef = useRef(null)
  const keyRef = useRef(null)
  const fillRef = useRef(null)
  const rimRef = useRef(null)
  const bluePointRef = useRef(null)
  const violetPointRef = useRef(null)
  const travelPointRef = useRef(null)

  const cameraOffset = useMemo(() => {
    const position = new Vector3(...HERO_CAMERA.position)
    const target = new Vector3(...HERO_CAMERA.target)
    return position.sub(target)
  }, [])
  const cameraTarget = useMemo(() => new Vector3(...HERO_CAMERA.target), [])
  const projected = useMemo(() => new Vector3(), [])
  const glowItems = useMemo(() => {
    const entries = []
    for (const [role, list] of Object.entries(assembly.glow)) {
      const delay = HERO_TIMELINE.lightDelay[role] ?? 1
      for (const item of list) entries.push({ ...item, delay, phase: entries.length * 0.7 })
    }
    return entries
  }, [assembly])

  useEffect(() => {
    if (!interactive) return undefined
    const handleMove = (event) => {
      pointerTarget.current.x = (event.clientX / window.innerWidth) * 2 - 1
      pointerTarget.current.y = (event.clientY / window.innerHeight) * 2 - 1
    }
    const handleLeave = () => {
      pointerTarget.current.x = 0
      pointerTarget.current.y = 0
    }
    window.addEventListener('pointermove', handleMove, { passive: true })
    window.addEventListener('pointerleave', handleLeave)
    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerleave', handleLeave)
    }
  }, [interactive])

  useEffect(() => {
    const canvas = gl.domElement
    const handleLost = (event) => {
      event.preventDefault()
      onContextLost?.()
    }
    canvas.addEventListener('webglcontextlost', handleLost)
    return () => canvas.removeEventListener('webglcontextlost', handleLost)
  }, [gl, onContextLost])

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05)
    timeRef.current += step
    const time = timeRef.current
    const stage = stageRef.current
    if (!startedRef.current) {
      startedRef.current = true
      onReady?.()
    }
    if (!stage) return

    const settleEnd = HERO_TIMELINE.settle
    const settleRaw = clamp01(time / settleEnd)
    const settle = easeInOutCubic(settleRaw)
    const layout = getHeroLayout(size.width, size.height)
    const aspect = size.width / Math.max(size.height, 1)
    const aspectFit = aspect < 0.82 ? Math.pow(0.82 / aspect, 0.73) : 1
    const pushIn = 1 + 0.065 * (1 - easeOutCubic(clamp01(time / (settleEnd + 0.25))))

    cameraTarget.set(...layout.target)
    camera.position
      .copy(cameraTarget)
      .addScaledVector(cameraOffset, layout.cameraScale * aspectFit * pushIn)
    if (camera.fov !== layout.fov) {
      camera.fov = layout.fov
      camera.updateProjectionMatrix()
    }
    camera.lookAt(cameraTarget)
    camera.updateMatrixWorld(true)

    const pointerWeight = smoothstep(1.45, 2.35, time) * (interactive ? 1 : 0)
    const blend = 1 - Math.exp(-step * 4.2)
    pointerCurrent.current.x += (pointerTarget.current.x - pointerCurrent.current.x) * blend
    pointerCurrent.current.y += (pointerTarget.current.y - pointerCurrent.current.y) * blend
    const idleYaw = Math.sin(time * 0.32) * 0.018 + Math.sin(time * 0.17 + 1.2) * 0.007
    const idlePitch = Math.sin(time * 0.27 + 0.6) * 0.006
    stage.rotation.y =
      (1 - easeOutCubic(clamp01(time / (settleEnd + 0.1)))) * -0.2 +
      idleYaw * settle +
      pointerCurrent.current.x * 0.08 * pointerWeight
    stage.rotation.x = idlePitch * settle + pointerCurrent.current.y * 0.03 * pointerWeight
    stage.position.y =
      0.235 + (1 - easeOutCubic(clamp01(time / (settleEnd + 0.1)))) * 0.012 + Math.sin(time * 0.45) * 0.0022 * settle

    const gpuMove = easeInOutCubic(
      clamp01((time - HERO_TIMELINE.componentDelay.gpu) / HERO_TIMELINE.componentDuration),
    )
    const ramMove = easeInOutCubic(
      clamp01((time - HERO_TIMELINE.componentDelay.ram) / HERO_TIMELINE.componentDuration),
    )
    const coolerMove = easeInOutCubic(
      clamp01((time - HERO_TIMELINE.componentDelay.cooler) / HERO_TIMELINE.componentDuration),
    )
    applyExplodedMotion(assembly.groups.gpu, assembly.motion.gpu, gpuMove)
    applyExplodedMotion(assembly.groups.cooler, assembly.motion.cooler, coolerMove)
    assembly.groups.ram.forEach((group, index) => {
      applyExplodedMotion(group, assembly.motion.ram[index], ramMove)
    })

    const fanSpin = smoothstep(1.3, 2.2, time)
    for (const fan of assembly.fans.gpu) {
      fan.rotation.z -= step * 1.05 * fanSpin
    }

    const lightFactor = smoothstep(0.05, HERO_TIMELINE.caseReveal, time)
    if (ambientRef.current) ambientRef.current.intensity = MathUtils.lerp(0.04, 0.2, lightFactor)
    if (keyRef.current) keyRef.current.intensity = MathUtils.lerp(0.25, 2.35, lightFactor)
    if (fillRef.current) fillRef.current.intensity = MathUtils.lerp(0.12, 0.95, lightFactor)
    if (rimRef.current) rimRef.current.intensity = MathUtils.lerp(0.1, 1.85, lightFactor)
    scene.environmentIntensity = MathUtils.lerp(0.12, 0.72, lightFactor)

    for (const item of glowItems) {
      const ramp = smoothstep(item.delay, item.delay + HERO_TIMELINE.lightFade, time)
      const shimmer = 1 + 0.03 * Math.sin(time * 1.15 + item.phase)
      item.material.emissiveIntensity = item.target * ramp * shimmer
    }

    const caseGlow = smoothstep(HERO_TIMELINE.lightDelay.case, HERO_TIMELINE.lightDelay.case + 0.5, time)
    const cpuGlow = smoothstep(HERO_TIMELINE.lightDelay.motherboard, HERO_TIMELINE.lightDelay.motherboard + 0.5, time)
    const sweepProgress = clamp01(
      (time - HERO_TIMELINE.sweepDelay) / HERO_TIMELINE.sweepDuration,
    )
    const travelBand = Math.exp(-Math.pow((sweepProgress - 0.5) * 3.6, 2))
    if (bluePointRef.current) {
      bluePointRef.current.intensity = 0.036 * caseGlow * (0.9 + 0.1 * Math.sin(time * 0.8))
    }
    if (violetPointRef.current) violetPointRef.current.intensity = 0.028 * cpuGlow
    if (travelPointRef.current) {
      travelPointRef.current.position.y = 0.12 + sweepProgress * 0.3
      travelPointRef.current.position.z = 0.16 - sweepProgress * 0.11
      travelPointRef.current.intensity = smoothstep(0.85, 1.4, time) * (0.006 + 0.034 * travelBand)
    }

    const strip = assembly.strip.material
    strip.uniforms.uTime.value = time
    strip.uniforms.uSweep.value = sweepProgress
    strip.uniforms.uOpacity.value = smoothstep(0.9, 1.5, time) * (1 - 0.25 * smoothstep(3.0, 4.0, time))

    stage.updateMatrixWorld(true)

    const entries = labelRefs?.current
    if (entries) {
      const offsets = getHeroLabelOffsets(size.width, size.height)
      for (const key of ['gpu', 'cpu', 'ram', 'cooling']) {
        const anchor = assembly.anchors[key]
        const entry = entries[key]
        if (!anchor || !entry?.label) continue
        anchor.getWorldPosition(projected)
        projected.project(camera)
        const ax = (projected.x * 0.5 + 0.5) * size.width
        const ay = (-projected.y * 0.5 + 0.5) * size.height
        const offset = offsets[key]
        const marginX = size.width < 480 ? 74 : 80
        const marginY = size.height < 360 ? 18 : 24
        const lx = Math.min(size.width - marginX, Math.max(marginX, ax + offset.x))
        const ly = Math.min(size.height - marginY, Math.max(marginY, ay + offset.y))
        entry.label.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0) translate(-50%, -50%)`
        if (entry.line) {
          entry.line.setAttribute('x1', ax.toFixed(1))
          entry.line.setAttribute('y1', ay.toFixed(1))
          entry.line.setAttribute('x2', lx.toFixed(1))
          entry.line.setAttribute('y2', ly.toFixed(1))
        }
        if (entry.dot) {
          entry.dot.setAttribute('cx', ax.toFixed(1))
          entry.dot.setAttribute('cy', ay.toFixed(1))
        }
      }
    }
  })

  return (
    <>
      <ambientLight ref={ambientRef} color="#b8c6ff" intensity={0.08} />
      <directionalLight ref={keyRef} position={[-2.4, 3.2, 2.6]} intensity={0.35} color="#eef3ff" />
      <directionalLight ref={fillRef} position={[-1.2, 0.3, 3.0]} intensity={0.2} color="#5673ff" />
      <directionalLight ref={rimRef} position={[1.4, 2.6, -2.2]} intensity={0.15} color="#9a7dff" />
      <pointLight ref={bluePointRef} position={[-0.03, 0.22, 0.11]} color="#5673ff" intensity={0} distance={0.95} decay={2} />
      <pointLight ref={violetPointRef} position={[0.012, 0.352, 0.012]} color="#a07cff" intensity={0} distance={0.85} decay={2} />
      <pointLight ref={travelPointRef} position={[-0.07, 0.12, 0.16]} color="#8f9dff" intensity={0} distance={0.9} decay={2} />

      <Environment resolution={quality.envResolution} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#e6eeff"
          position={[0, 3.2, -2.4]}
          scale={[5.2, 2.4, 1]}
          target={[0, 0.2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={3.3}
          color="#4d6bff"
          position={[-3.4, 1.2, 2.2]}
          scale={[2.2, 3.8, 1]}
          target={[0, 0.22, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.3}
          color="#8f6bff"
          position={[3.1, 1.3, 1.2]}
          scale={[2.2, 3.4, 1]}
          target={[0, 0.22, 0]}
        />
        <Lightformer
          form="rect"
          intensity={4.2}
          color="#ffffff"
          position={[-1.7, 2.3, 1.8]}
          scale={[0.5, 3.4, 1]}
          target={[-0.04, 0.25, 0]}
        />
      </Environment>

      <group ref={stageRef} position={[0, 0.235, 0]}>
        <group position={[0, -0.235, 0]}>
          <primitive object={assembly.root} />
        </group>
      </group>
    </>
  )
}
