import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { HARDWARE_PIECES } from './introConfig.js'
import HardwareModel from './HardwareModel.jsx'

function HardwarePiece({ piece, state, director, layout, shadows, scene }) {
  const groupRef = useRef(null)

  useFrame(() => {
    const group = groupRef.current
    if (!group) return

    const orbit = piece.orbit
    const radiusX = orbit.radiusX * orbit.factor * layout.orbitXScale
    const radiusZ = orbit.radiusZ * orbit.factor * layout.orbitZScale
    const angle = orbit.angle + director.orbitPhase * orbit.speed
    const cosAngle = Math.cos(angle)
    const sinAngle = Math.sin(angle)
    const orbitX = cosAngle * radiusX
    const orbitZ = sinAngle * radiusZ
    const orbitY = orbit.height + Math.sin(angle * 0.9 + orbit.bobPhase + director.elapsed * 0.35) * orbit.bob

    const entrance = state.entrance
    const collapse = state.collapse
    const enterEase = entrance * entrance * (3 - 2 * entrance)

    let x = orbitX
    let y = orbitY
    let z = orbitZ
    let scale = piece.size * layout.pieceScale

    if (entrance < 1) {
      const arc = Math.sin(Math.PI * entrance)
      const start = piece.entrance.start
      const entranceArc = piece.entrance.arc
      const scaleX = layout.entranceScale?.[0] ?? 1
      const scaleY = layout.entranceScale?.[1] ?? 1
      const scaleZ = layout.entranceScale?.[2] ?? 1
      const startX = start[0] * scaleX
      const startY = start[1] * scaleY
      const startZ = start[2] * scaleZ
      x = startX + (orbitX - startX) * entrance + entranceArc[0] * scaleX * arc
      y = startY + (orbitY - startY) * entrance + entranceArc[1] * scaleY * arc
      z = startZ + (orbitZ - startZ) * entrance + entranceArc[2] * scaleZ * arc
      scale *= 0.8 + 0.2 * enterEase
    }

    if (collapse > 0) {
      const spiralAngle = angle + piece.collapse.turns * Math.PI * 2 * Math.pow(collapse, 1.12)
      const radiusScale = Math.pow(1 - collapse, 1.18)
      const drift = Math.sin(spiralAngle * 1.2 + orbit.bobPhase) * orbit.bob * (1 - collapse) * 0.55
      x = Math.cos(spiralAngle) * radiusX * radiusScale
      z = Math.sin(spiralAngle) * radiusZ * radiusScale
      y = orbitY * (1 - collapse) * (1 - collapse * 0.35) + drift
      scale = piece.size * layout.pieceScale * (1 - 0.82 * Math.pow(collapse, 1.15))
    }

    group.position.set(x, y, z)
    group.scale.setScalar(scale)
    group.visible = director.sequenceStarted && entrance > 0.0001 && collapse < 0.992

    const base = piece.orientation
    const enterSpin = 1 - entrance
    const collapseSpin = collapse > 0 ? Math.pow(collapse, 1.28) : 0
    const idle = director.orbitPhase * piece.idleSpin
    group.rotation.set(
      base[0] + piece.entrance.spin[0] * enterSpin + piece.collapse.spin[0] * collapseSpin + idle * 0.35,
      base[1] + piece.entrance.spin[1] * enterSpin + piece.collapse.spin[1] * collapseSpin + idle,
      base[2] + piece.entrance.spin[2] * enterSpin + piece.collapse.spin[2] * collapseSpin + idle * 0.25,
    )
  })

  return (
    <group ref={groupRef} name={`hardware-${piece.id}`}>
      <HardwareModel scene={scene} shadows={shadows} />
    </group>
  )
}

export default function HardwareModels({ scenes, director, layout, quality }) {
  return (
    <group rotation={layout.ringTilt}>
      {HARDWARE_PIECES.map((piece, index) => {
        const scene = scenes[piece.model]
        if (!scene) return null
        return (
          <HardwarePiece
            key={piece.id}
            piece={piece}
            state={director.pieces[index]}
            director={director}
            layout={layout}
            shadows={quality.shadows}
            scene={scene}
          />
        )
      })}
    </group>
  )
}
