import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending } from 'three'
import { NOISE_GLSL } from './shaderUtils.js'

const VERTEX = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const FRAGMENT = `
${NOISE_GLSL}
uniform float uTime;
uniform float uIntensity;
varying vec2 vUv;

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;
  float angle = atan(p.y, p.x + 0.00001);
  float localTime = uTime;

  float innerMask = smoothstep(0.235, 0.285, r);
  float outerMask = 1.0 - smoothstep(0.45, 0.92, r);

  float ringDelta = (r - 0.285) / 0.035;
  float ring = exp(-ringDelta * ringDelta);
  float arcs = pow(max(abs(sin(angle)), 0.0001), 2.4);
  float swirlA = fbm(
    vec2(cos(angle * 2.0 - localTime * 0.5), sin(angle * 2.0 - localTime * 0.5)) * 2.2
    + vec2(r * 5.5, localTime * 0.25)
  );
  float haloDelta = (r - 0.42) / 0.16;
  float halo = exp(-haloDelta * haloDelta) * (0.18 + 0.82 * arcs) * (0.35 + swirlA * 0.8);

  float distortion = fbm(
    vec2(cos(angle + r * 4.0 + localTime * 0.35), sin(angle + r * 4.0 + localTime * 0.35)) * 3.4
    + vec2(r * 2.0, r * 3.0)
  );
  float veilDelta = (r - 0.55) / 0.24;
  float veil = exp(-veilDelta * veilDelta) * 0.16 * smoothstep(0.35, 0.75, distortion);

  float intensity = (ring * 1.0 + halo * 0.85 + veil) * innerMask * outerMask * uIntensity;

  vec3 color = mix(vec3(0.16, 0.34, 1.0), vec3(0.62, 0.30, 1.0), smoothstep(0.27, 0.75, r));
  color = mix(color, vec3(0.85, 0.92, 1.0), clamp(ring * 0.85, 0.0, 1.0));

  gl_FragColor = vec4(color * intensity * 1.5, intensity);
}
`

export default function GravitationalDistortion({ director }) {
  const meshRef = useRef(null)
  const materialRef = useRef(null)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 0 },
    }),
    [],
  )

  useFrame((state) => {
    const mesh = meshRef.current
    const material = materialRef.current
    if (!mesh || !material) return
    mesh.quaternion.copy(state.camera.quaternion)
    material.uniforms.uTime.value = director.bh.time
    material.uniforms.uIntensity.value =
      director.bh.lens * (0.5 + director.bh.horizon * 0.45) + director.bh.pull * 0.35
  })

  return (
    <mesh ref={meshRef} frustumCulled={false} renderOrder={2}>
      <planeGeometry args={[8, 8, 1, 1]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={VERTEX}
        fragmentShader={FRAGMENT}
        transparent
        depthWrite={false}
        depthTest={false}
        blending={AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  )
}
