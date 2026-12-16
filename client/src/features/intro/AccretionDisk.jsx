import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Color, DoubleSide } from 'three'
import { NOISE_GLSL } from './shaderUtils.js'

const DISK_VERTEX = `
varying vec2 vPos;
void main() {
  vPos = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const DISK_FRAGMENT = `
${NOISE_GLSL}
uniform float uTime;
uniform float uIntensity;
uniform float uOpacity;
uniform float uSpeed;
uniform float uInner;
uniform float uOuter;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
varying vec2 vPos;

void main() {
  float radius = length(vPos);
  float t = clamp((radius - uInner) / max(0.001, uOuter - uInner), 0.0, 1.0);
  float angle = atan(vPos.y, vPos.x + 0.00001);
  float localTime = uTime * uSpeed;

  float swirlAngle = angle + radius * 0.85 - localTime * 0.55;
  float n1 = fbm(vec2(cos(swirlAngle), sin(swirlAngle)) * 2.6 + vec2(radius * 1.7, radius * 0.6 - localTime * 0.22));
  float n2 = fbm(
    vec2(
      cos(angle * 2.0 + radius * 0.5 + localTime * 0.42),
      sin(angle * 2.0 + radius * 0.5 + localTime * 0.42)
    ) * 4.2 + vec2(radius * 2.4, localTime * 0.35)
  );
  float bands = smoothstep(0.18, 0.88, n1 * 0.68 + n2 * 0.55);

  float innerFade = smoothstep(0.0, 0.12, t);
  float outerFade = pow(max(0.0001, 1.0 - t), 1.55);
  float rimDelta = (t - 0.11) / 0.075;
  float rim = exp(-rimDelta * rimDelta);
  float profile = innerFade * outerFade;
  float intensity = (profile * (0.25 + bands * 1.05) + rim * 0.95) * uIntensity;

  vec3 color = mix(uColorA, uColorB, smoothstep(0.1, 0.82, t + (bands - 0.5) * 0.3));
  color = mix(color, uColorC, clamp(rim * 0.8 + (1.0 - t) * bands * 0.32, 0.0, 1.0));

  float alpha = clamp(intensity * uOpacity, 0.0, 1.0);
  gl_FragColor = vec4(color * (0.85 + intensity * 1.2), alpha);
}
`

const DISK_LAYERS = [
  {
    id: 'outer',
    inner: 2.45,
    outer: 4.85,
    opacity: 0.36,
    speed: 0.62,
    brightness: 0.72,
    colors: ['#2d4cff', '#7b3dff', '#a9bfff'],
  },
  {
    id: 'main',
    inner: 1.3,
    outer: 3.9,
    opacity: 0.92,
    speed: 1.0,
    brightness: 1.0,
    colors: ['#315cff', '#8a4cff', '#dbe7ff'],
  },
  {
    id: 'inner',
    inner: 1.08,
    outer: 2.18,
    opacity: 0.68,
    speed: 1.72,
    brightness: 1.25,
    colors: ['#6d9bff', '#b677ff', '#f2f6ff'],
  },
]

function DiskLayer({ layer, director, segments }) {
  const materialRef = useRef(null)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 0 },
      uOpacity: { value: layer.opacity },
      uSpeed: { value: layer.speed },
      uInner: { value: layer.inner },
      uOuter: { value: layer.outer },
      uColorA: { value: new Color(layer.colors[0]) },
      uColorB: { value: new Color(layer.colors[1]) },
      uColorC: { value: new Color(layer.colors[2]) },
    }),
    [layer],
  )

  useFrame(() => {
    const material = materialRef.current
    if (!material) return
    material.uniforms.uTime.value = director.bh.time
    material.uniforms.uIntensity.value = director.bh.disk * layer.brightness
  })

  return (
    <mesh frustumCulled={false}>
      <ringGeometry args={[layer.inner, layer.outer, segments, 1]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={DISK_VERTEX}
        fragmentShader={DISK_FRAGMENT}
        transparent
        depthWrite={false}
        side={DoubleSide}
        blending={AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  )
}

export default function AccretionDisk({ director, segments = 160 }) {
  return (
    <group>
      {DISK_LAYERS.map((layer) => (
        <DiskLayer key={layer.id} layer={layer} director={director} segments={segments} />
      ))}
    </group>
  )
}
