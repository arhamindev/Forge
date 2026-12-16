import { Component, memo, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { ACESFilmicToneMapping } from 'three'
import { BASE_ORBIT_RATE, getViewportLayout } from './introConfig.js'
import { loadHardwareModels } from './loadHardwareModels.js'
import HardwareModels from './HardwareModels.jsx'
import BlackHole from './BlackHole.jsx'

class StageBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    this.props.onError?.(error)
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

function DirectorClock({ director }) {
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    director.elapsed += dt
    director.orbitPhase += dt * director.orbitSpeed * BASE_ORBIT_RATE
    director.bh.time += dt
    if (director.shake > 0.0005) {
      director.shake *= Math.exp(-dt * 5.2)
    } else {
      director.shake = 0
    }
  })
  return null
}

function CameraRig({ director, layout }) {
  const camera = useThree((state) => state.camera)
  const lastFov = useRef(0)

  useFrame(() => {
    const approach = director.camera.approach
    const pull = director.bh.pull
    const settle = 1 - approach
    const baseZ = layout.cameraZ
    const baseY = layout.cameraY
    const idle = director.elapsed
    const orbit = director.orbitPhase

    const swayX = Math.sin(orbit * 1.25) * 0.16
    const swayY = Math.cos(orbit * 1.55 + 0.7) * 0.09
    const z = baseZ * (1 + settle * 0.4) * (1 - 0.72 * pull)
    const y = baseY * (1 + settle * 1.05) * (1 - pull * 0.5) + swayY * (1 - settle * 0.5) * (1 - pull)
    const x = swayX * (1 - pull) + settle * 0.35 + Math.sin(idle * 0.22) * 0.05 * (1 - pull)

    const shake = director.shake
    let jitterX = 0
    let jitterY = 0
    let jitterZ = 0
    let roll = 0
    if (shake > 0.001) {
      const t = director.elapsed * 47
      const n1 = Math.sin(t * 1.73 + 0.4) * Math.sin(t * 0.87 + 2.1)
      const n2 = Math.sin(t * 2.11 + 1.2) * Math.cos(t * 1.31 + 0.7)
      const n3 = Math.sin(t * 1.43 + 2.4)
      jitterX = n1 * shake * 0.55
      jitterY = n2 * shake * 0.44
      jitterZ = n3 * shake * 0.22
      roll = Math.sin(t * 1.97 + 0.9) * shake * 0.022
    }

    camera.position.set(x + jitterX, y + jitterY, z + jitterZ)
    camera.lookAt(0, 0, 0)
    if (roll !== 0) camera.rotateZ(roll)

    const fov = layout.fov + settle * 4 + pull * 16
    if (Math.abs(lastFov.current - fov) > 0.02) {
      camera.fov = fov
      camera.updateProjectionMatrix()
      lastFov.current = fov
    }
  })

  return null
}

function ContextGuard({ onLost }) {
  const gl = useThree((state) => state.gl)

  useEffect(() => {
    const canvas = gl.domElement
    function handleLost(event) {
      event.preventDefault()
      onLost?.()
    }
    canvas.addEventListener('webglcontextlost', handleLost, false)
    return () => canvas.removeEventListener('webglcontextlost', handleLost, false)
  }, [gl, onLost])

  return null
}

function SceneLighting({ director, quality }) {
  const keyRef = useRef(null)
  const blueRef = useRef(null)
  const violetRef = useRef(null)

  useFrame(() => {
    const bh = director.bh
    const presence = Math.max(bh.horizon, bh.pull * 0.85)
    if (keyRef.current) keyRef.current.intensity = 3.4 * (1 - presence * 0.55)
    if (blueRef.current) blueRef.current.intensity = bh.disk * 34 * (0.65 + bh.pull * 0.75) + bh.horizon * 5
    if (violetRef.current) violetRef.current.intensity = bh.disk * 24 * (0.65 + bh.pull * 0.65) + bh.horizon * 3.5
  })

  return (
    <>
      <ambientLight intensity={0.4} color="#d3ddff" />
      <hemisphereLight args={['#dbe6ff', '#151126', 0.72]} />
      <directionalLight
        ref={keyRef}
        position={[5, 7, 7]}
        intensity={3.4}
        color="#f0f4ff"
        castShadow={quality.shadows}
        shadow-mapSize-width={quality.shadowMapSize}
        shadow-mapSize-height={quality.shadowMapSize}
        shadow-camera-near={0.5}
        shadow-camera-far={40}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[0, 2, 9]} intensity={0.95} color="#dce7ff" />
      <directionalLight position={[-6, -2, -4]} intensity={1.75} color="#5b7cff" />
      <directionalLight position={[5, -4, -6]} intensity={1.45} color="#8a5cff" />
      <pointLight ref={blueRef} position={[0.4, 0.2, 1.6]} color="#4f7dff" intensity={0} distance={18} decay={2} />
      <pointLight ref={violetRef} position={[-0.8, -0.3, 0.6]} color="#9a5cff" intensity={0} distance={16} decay={2} />
      <Environment resolution={quality.envResolution} frames={1}>
        <Lightformer form="rect" intensity={4.2} color="#eef3ff" position={[0, 4, -6]} scale={[12, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={4.8} color="#3d63ff" position={[-5, 1, 3]} scale={[4, 8, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={4.0} color="#8a55ff" position={[5, -1, 2]} scale={[4, 8, 1]} target={[0, 0, 0]} />
        <Lightformer form="circle" intensity={2.8} color="#bdd2ff" position={[0, 7, 2]} scale={5} target={[0, 0, 0]} />
      </Environment>
    </>
  )
}

function SceneContent({ director, scenes, quality, onContextLost }) {
  const size = useThree((state) => state.size)
  const layout = useMemo(() => getViewportLayout(size.width, size.height), [size.width, size.height])

  return (
    <>
      <color attach="background" args={['#05060B']} />
      <ContextGuard onLost={onContextLost} />
      <DirectorClock director={director} />
      <CameraRig director={director} layout={layout} />
      <SceneLighting director={director} quality={quality} />
      <HardwareModels scenes={scenes} director={director} layout={layout} quality={quality} />
      <BlackHole director={director} layout={layout} quality={quality} />
    </>
  )
}

function IntroScene({ director, quality, onProgress, onReady, onError }) {
  const [scenes, setScenes] = useState(null)

  useEffect(() => {
    let cancelled = false
    loadHardwareModels((value) => {
      if (!cancelled) onProgress?.(value)
    })
      .then(({ scenes: loaded }) => {
        if (cancelled) return
        if (Object.keys(loaded).length === 0) {
          onError?.(new Error('Hardware models could not be loaded'))
          return
        }
        setScenes(loaded)
      })
      .catch((error) => {
        if (!cancelled) onError?.(error)
      })
    return () => {
      cancelled = true
    }
  }, [onProgress, onError])

  useEffect(() => {
    if (!scenes) return undefined
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => onReady?.())
    })
    return () => cancelAnimationFrame(frame)
  }, [scenes, onReady])

  if (!scenes) return null

  const handleContextLost = () => onError?.(new Error('WebGL context lost'))

  return (
    <StageBoundary onError={onError}>
      <Canvas
        className="intro-canvas"
        style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none' }}
        dpr={[1, quality.maxDpr]}
        gl={{
          antialias: quality.antialias,
          alpha: false,
          powerPreference: 'high-performance',
          stencil: false,
          depth: true,
        }}
        shadows={quality.shadows ? 'percentage' : false}
        camera={{ fov: 38, near: 0.1, far: 120, position: [0, 1.55, 12.6] }}
        onCreated={({ gl }) => {
          gl.toneMapping = ACESFilmicToneMapping
          gl.toneMappingExposure = 1.16
          gl.setClearColor('#05060B', 1)
        }}
      >
        <SceneContent director={director} scenes={scenes} quality={quality} onContextLost={handleContextLost} />
      </Canvas>
    </StageBoundary>
  )
}

export default memo(IntroScene)
