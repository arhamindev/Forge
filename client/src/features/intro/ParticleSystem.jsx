import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending } from 'three'

const VERTEX = `
attribute float aAngle;
attribute float aRadius;
attribute float aSpeed;
attribute float aOffset;
attribute float aY;
attribute float aSize;
attribute float aTint;
uniform float uTime;
uniform float uOpacity;
uniform float uPixelRatio;
uniform float uPointScale;
varying float vAlpha;
varying float vTint;

void main() {
  float life = fract(uTime * aSpeed + aOffset);
  float ease = pow(max(life, 0.0001), 1.55);
  float radius = mix(aRadius, 0.72, ease);
  float angle = aAngle + ease * (2.4 + aSpeed * 16.0) + uTime * 0.08;
  float y = aY * (1.0 - ease * 0.9) + sin(angle * 2.0 + aOffset * 6.2831) * 0.05 * (1.0 - ease);
  vec3 transformed = vec3(cos(angle) * radius, sin(angle) * radius, y);
  vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  float fadeIn = smoothstep(0.0, 0.08, life);
  float fadeOut = 1.0 - smoothstep(0.74, 0.98, life);
  vAlpha = fadeIn * fadeOut * uOpacity;
  vTint = aTint;
  gl_PointSize = aSize * uPointScale * uPixelRatio * (34.0 / max(1.0, -mvPosition.z));
}
`

const FRAGMENT = `
varying float vAlpha;
varying float vTint;

void main() {
  vec2 coord = gl_PointCoord - 0.5;
  float dist = length(coord);
  if (dist > 0.5) discard;
  float core = smoothstep(0.5, 0.0, dist);
  float core2 = core * core;
  float glow = core2;
  vec3 color = mix(vec3(0.32, 0.55, 1.0), vec3(0.72, 0.4, 1.0), vTint);
  color = mix(color, vec3(0.9, 0.95, 1.0), core2 * core2 * 0.6);
  gl_FragColor = vec4(color * glow * 1.3, glow * vAlpha);
}
`

function buildParticleAttributes(count) {
  let seed = 20261216
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
  const position = new Float32Array(count * 3)
  const aAngle = new Float32Array(count)
  const aRadius = new Float32Array(count)
  const aSpeed = new Float32Array(count)
  const aOffset = new Float32Array(count)
  const aY = new Float32Array(count)
  const aSize = new Float32Array(count)
  const aTint = new Float32Array(count)

  for (let i = 0; i < count; i += 1) {
    aAngle[i] = random() * Math.PI * 2
    aRadius[i] = 1.28 + Math.pow(random(), 0.72) * 3.15
    aSpeed[i] = 0.035 + random() * 0.1
    aOffset[i] = random()
    aY[i] = (random() - 0.5) * 0.48
    aSize[i] = 0.55 + random() * 1.35
    aTint[i] = random()
  }

  return { position, aAngle, aRadius, aSpeed, aOffset, aY, aSize, aTint }
}

export default function ParticleSystem({ director, count = 900, pointScale = 1 }) {
  const pointsRef = useRef(null)
  const materialRef = useRef(null)
  const attributes = useMemo(() => buildParticleAttributes(count), [count])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uPointScale: { value: pointScale },
    }),
    [pointScale],
  )

  useFrame(() => {
    const points = pointsRef.current
    const material = materialRef.current
    if (!points || !material) return
    const particles = director.bh.particles
    points.visible = particles > 0.001
    material.uniforms.uTime.value = director.bh.time
    material.uniforms.uOpacity.value = particles
  })

  return (
    <points ref={pointsRef} frustumCulled={false} visible={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[attributes.position, 3]} />
        <bufferAttribute attach="attributes-aAngle" args={[attributes.aAngle, 1]} />
        <bufferAttribute attach="attributes-aRadius" args={[attributes.aRadius, 1]} />
        <bufferAttribute attach="attributes-aSpeed" args={[attributes.aSpeed, 1]} />
        <bufferAttribute attach="attributes-aOffset" args={[attributes.aOffset, 1]} />
        <bufferAttribute attach="attributes-aY" args={[attributes.aY, 1]} />
        <bufferAttribute attach="attributes-aSize" args={[attributes.aSize, 1]} />
        <bufferAttribute attach="attributes-aTint" args={[attributes.aTint, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={VERTEX}
        fragmentShader={FRAGMENT}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        toneMapped={false}
      />
    </points>
  )
}
