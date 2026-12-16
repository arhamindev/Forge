import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending } from 'three'
import AccretionDisk from './AccretionDisk.jsx'
import ParticleSystem from './ParticleSystem.jsx'
import GravitationalDistortion from './GravitationalDistortion.jsx'

const SURFACE_VERTEX = `
varying vec3 vNormalView;
varying vec3 vViewDir;
varying vec3 vLocal;
void main() {
  vLocal = normalize(position);
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  vNormalView = normalize(normalMatrix * normal);
  vViewDir = normalize(-mvPosition.xyz);
  gl_Position = projectionMatrix * mvPosition;
}
`

const HORIZON_FRAGMENT = `
uniform float uTime;
varying vec3 vNormalView;
varying vec3 vViewDir;
varying vec3 vLocal;

void main() {
  float facing = clamp(dot(normalize(vNormalView), normalize(vViewDir)), 0.0, 1.0);
  float fresnel = pow(max(1.0 - facing, 0.0001), 3.6);
  float swirl = 0.5 + 0.5 * sin(vLocal.y * 7.0 + vLocal.x * 5.0 + uTime * 0.55);
  vec3 base = vec3(0.002, 0.003, 0.008);
  vec3 rim = vec3(0.05, 0.10, 0.28) * fresnel * (0.32 + swirl * 0.2);
  gl_FragColor = vec4(base + rim, 1.0);
}
`

const PHOTON_FRAGMENT = `
uniform float uTime;
uniform float uIntensity;
varying vec3 vNormalView;
varying vec3 vViewDir;
varying vec3 vLocal;

void main() {
  float facing = clamp(dot(normalize(vNormalView), normalize(vViewDir)), 0.0, 1.0);
  float fresnel = pow(max(1.0 - facing, 0.0001), 3.1);
  float core = pow(max(fresnel, 0.0001), 4.5);
  float pulse = 0.78 + 0.22 * sin(vLocal.y * 5.0 + uTime * 0.9);
  vec3 blue = vec3(0.28, 0.5, 1.0);
  vec3 violet = vec3(0.66, 0.38, 1.0);
  vec3 color = mix(blue, violet, smoothstep(-0.4, 0.9, vLocal.y));
  color = mix(color, vec3(0.86, 0.93, 1.0), clamp(core * 1.1, 0.0, 1.0));
  float alpha = (fresnel * 0.46 + core * 0.95) * uIntensity * pulse;
  alpha = clamp(alpha, 0.0, 1.0);
  gl_FragColor = vec4(color * alpha * 1.55, alpha);
}
`

function EventHorizon({ director, segments }) {
  const materialRef = useRef(null)
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), [])

  useFrame(() => {
    if (materialRef.current) materialRef.current.uniforms.uTime.value = director.bh.time
  })

  return (
    <mesh renderOrder={0}>
      <sphereGeometry args={[0.985, segments, Math.round(segments * 0.7)]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={SURFACE_VERTEX}
        fragmentShader={HORIZON_FRAGMENT}
        toneMapped={false}
      />
    </mesh>
  )
}

function PhotonRing({ director, segments }) {
  const materialRef = useRef(null)
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uIntensity: { value: 0 } }), [])

  useFrame(() => {
    const material = materialRef.current
    if (!material) return
    material.uniforms.uTime.value = director.bh.time
    material.uniforms.uIntensity.value =
      (director.bh.horizon * 0.4 + director.bh.disk * 0.82) * (1 + director.bh.pull * 0.45)
  })

  return (
    <mesh renderOrder={1}>
      <sphereGeometry args={[1.045, segments, Math.round(segments * 0.7)]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={SURFACE_VERTEX}
        fragmentShader={PHOTON_FRAGMENT}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  )
}

export default function BlackHole({ director, layout, quality }) {
  const groupRef = useRef(null)
  const sphereSegments = quality.tier === 'lite' ? 40 : 64

  useFrame(() => {
    const group = groupRef.current
    if (!group) return
    const bh = director.bh
    const baseRadius = 0.015 + bh.horizon * 0.62
    const finalZ = layout.cameraZ * 0.28
    const fillRadius = finalZ * 0.93
    const pullEase = Math.pow(bh.pull, 1.28)
    const radius = baseRadius + (fillRadius - baseRadius) * pullEase
    group.scale.setScalar(radius)
    group.visible = bh.horizon > 0.0005 || bh.lens > 0.001 || bh.disk > 0.001
  })

  return (
    <group ref={groupRef} visible={false}>
      <EventHorizon director={director} segments={sphereSegments} />
      <PhotonRing director={director} segments={sphereSegments} />
      <group rotation={[layout.ringTilt[0] - Math.PI / 2, layout.ringTilt[1], layout.ringTilt[2]]}>
        <AccretionDisk director={director} segments={quality.diskSegments} />
        <ParticleSystem
          director={director}
          count={quality.particles}
          pointScale={quality.tier === 'lite' ? 0.85 : 1}
        />
      </group>
      <GravitationalDistortion director={director} />
    </group>
  )
}
