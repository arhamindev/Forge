import { Component, useCallback, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { ACESFilmicToneMapping } from 'three'
import fallbackDesktop from '../../assets/images/hero-pc-fallback.webp'
import fallbackTall from '../../assets/images/hero-pc-fallback-tall.webp'
import fallbackMobile from '../../assets/images/hero-pc-fallback-mobile.webp'
import {
  HERO_CAMERA,
  detectHeroQuality,
  prefersReducedMotion,
  supportsWebGL,
} from './heroConfig.js'
import { createHeroAssembly } from './createHeroAssembly.js'
import { HeroLabels } from './HeroLabels.jsx'
import { HeroSceneContent } from './HeroPCScene.jsx'
import { loadHeroModels } from './loadHeroModels.js'
import './HeroPCVisual.css'

class HeroSceneBoundary extends Component {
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

export default function HeroPCVisual() {
  const [webglAvailable] = useState(() => supportsWebGL())
  const [reducedMotion] = useState(() => prefersReducedMotion())
  const [quality] = useState(() => detectHeroQuality())
  const [scenes, setScenes] = useState(null)
  const [assembly, setAssembly] = useState(null)
  const [failed, setFailed] = useState(false)
  const [ready, setReady] = useState(false)

  const stageRef = useRef(null)
  const labelRefs = useRef({})
  const use3D = webglAvailable && !reducedMotion && !failed

  useEffect(() => {
    if (!use3D) return undefined
    let active = true
    loadHeroModels()
      .then((loaded) => {
        if (active) setScenes(loaded)
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    return () => {
      active = false
    }
  }, [use3D])

  useEffect(() => {
    if (!scenes) return
    try {
      setAssembly(createHeroAssembly(scenes))
    } catch {
      setFailed(true)
    }
  }, [scenes])

  const handleReady = useCallback(() => setReady(true), [])
  const handleError = useCallback(() => setFailed(true), [])

  const live = use3D && Boolean(assembly)
  const modeClass = live ? 'hero-pc--live' : 'hero-pc--fallback'
  const className = [
    'hero-pc',
    modeClass,
    ready && live ? 'hero-pc--ready' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={className}>
      <picture>
        <source media="(max-width: 680px)" srcSet={fallbackMobile} type="image/webp" />
        <source media="(max-width: 1100px)" srcSet={fallbackTall} type="image/webp" />
        <img
          className="hero-pc__fallback"
          src={fallbackDesktop}
          alt=""
          draggable="false"
          decoding="async"
        />
      </picture>
      <div className="hero-pc__floor" aria-hidden="true" />
      {live ? (
        <div className="hero-pc__stage">
          <HeroSceneBoundary onError={handleError}>
            <Canvas
              dpr={[1, quality.maxDpr]}
              camera={{
                position: HERO_CAMERA.position,
                fov: HERO_CAMERA.fov,
                near: HERO_CAMERA.near,
                far: HERO_CAMERA.far,
              }}
              gl={{
                antialias: quality.antialias,
                alpha: true,
                powerPreference: 'high-performance',
                stencil: false,
                depth: true,
              }}
              onCreated={({ gl }) => {
                gl.toneMapping = ACESFilmicToneMapping
                gl.toneMappingExposure = 1.15
                gl.setClearColor(0x000000, 0)
              }}
            >
              <HeroSceneContent
                assembly={assembly}
                quality={quality}
                interactive={quality.interactive}
                stageRef={stageRef}
                labelRefs={labelRefs}
                onReady={handleReady}
                onContextLost={handleError}
              />
            </Canvas>
          </HeroSceneBoundary>
        </div>
      ) : null}
      <HeroLabels labelRefs={labelRefs} staticMode={!live} />
    </div>
  )
}
