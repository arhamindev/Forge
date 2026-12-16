import {
  AdditiveBlending,
  Box3,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  ShaderMaterial,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from 'three'

const blueGlow = { color: '#0c1545', emissive: '#4f6cff', intensity: 1.2 }
const violetGlow = { color: '#1b1145', emissive: '#8f6bff', intensity: 1.1 }
const accentGlow = { color: '#101a45', emissive: '#7d8fff', intensity: 1.1 }
const iceGlow = { color: '#3f4f78', emissive: '#c3d5ff', intensity: 0.8 }

function trackGlow(list, material, target) {
  if (!list.some((item) => item.material === material)) {
    list.push({ material, target })
  }
}

function applyGlow(material, spec, list, target = spec.intensity) {
  if (material.color) material.color.set(spec.color)
  if (material.emissive) {
    material.emissive.set(spec.emissive)
    material.emissiveIntensity = 0
  }
  material.toneMapped = false
  trackGlow(list, material, target)
  material.needsUpdate = true
}

function tuneMaterial(material, role, glow) {
  const m = material.clone()
  m.name = material.name
  m.envMapIntensity = 1
  const name = material.name
  const list = glow[role]

  if (name === 'Glass') {
    m.transparent = true
    m.opacity = 0.04
    m.color.set('#6d7fa8')
    m.roughness = 0.025
    m.metalness = 0
    m.depthWrite = false
    m.envMapIntensity = 0.8
    m.needsUpdate = true
    return m
  }
  if (name === 'Stand_Clear') {
    m.transparent = true
    m.opacity = 0
    m.visible = false
    return m
  }
  if (name === 'Fan_Glow') {
    m.transparent = true
    m.depthWrite = false
    m.opacity = 0.46
    m.color.set('#0c1545')
    applyGlow(m, { color: '#0c1545', emissive: '#4f6cff', intensity: 1.05 }, list)
    return m
  }
  if (name === 'LED_Cyan') {
    applyGlow(m, blueGlow, list, role === 'case' ? 1.15 : 1.25)
    return m
  }
  if (name === 'LED_Violet') {
    applyGlow(m, violetGlow, list, role === 'motherboard' ? 1.05 : 1.02)
    return m
  }
  if (name === 'LED_Pink') {
    applyGlow(m, accentGlow, list, 1.12)
    return m
  }
  if (name === 'LED_White') {
    applyGlow(m, iceGlow, list, 0.85)
    return m
  }
  if (name === 'LED_Green') {
    applyGlow(m, blueGlow, list, 1.0)
    return m
  }
  if (name === 'LED_Amber') {
    applyGlow(m, violetGlow, list, 1.0)
    return m
  }

  if (name === 'Case_Black') {
    m.color.multiplyScalar(0.58)
    m.envMapIntensity = 0.85
  } else if (name === 'Mesh') {
    m.color.multiplyScalar(0.6)
    m.envMapIntensity = 0.75
  } else if (name === 'Alu_Black' || name === 'Screw' || name === 'Port_Metal' || name === 'Gold') {
    m.envMapIntensity = 1.15
  } else if (name === 'Plastic' || name === 'Dark_Plastic' || name === 'Rubber') {
    m.color.multiplyScalar(0.6)
    m.envMapIntensity = 0.5
  } else if (name === 'Frit' || name === 'Dark') {
    m.envMapIntensity = 0.4
  } else if (name === 'CPU') {
    m.envMapIntensity = 1.55
    m.roughness = 0.24
  } else if (name === 'Board') {
    m.envMapIntensity = 0.9
    m.roughness = 0.42
  } else if (name === 'IO_Shield' || name === 'Heatsink' || name === 'Heatsink_Dark') {
    m.envMapIntensity = 1.3
  } else if (name === 'Jack_Green') {
    m.color.set('#2c4a9f')
    m.needsUpdate = true
  } else if (name === 'Jack_Pink') {
    m.color.set('#7d61c8')
    m.needsUpdate = true
  } else if (name === 'Shroud') {
    m.envMapIntensity = 1.0
    m.roughness = 0.38
  } else if (name === 'Shroud_Grey') {
    m.color.multiplyScalar(0.62)
    m.envMapIntensity = 1.1
  } else if (name === 'Fan_Blade') {
    m.color.multiplyScalar(0.7)
    m.envMapIntensity = 0.8
  } else if (name === 'Fin' || name === 'Copper') {
    m.envMapIntensity = 1.3
  } else if (name === 'Alu') {
    if (role === 'ram') {
      m.color.set('#56617c')
      m.metalness = 0.85
      m.roughness = 0.32
      m.envMapIntensity = 1.15
    } else {
      m.envMapIntensity = 1.3
    }
  } else if (name === 'PCB_Edge') {
    m.envMapIntensity = 1.15
  }
  return m
}

function prepareScene(scene, role, glow) {
  const object = scene.clone(true)
  const cache = new Map()
  object.traverse((node) => {
    if (!node.isMesh) return
    const swap = (material) => {
      if (!cache.has(material.uuid)) {
        cache.set(material.uuid, tuneMaterial(material, role, glow))
      }
      return cache.get(material.uuid)
    }
    node.material = Array.isArray(node.material) ? node.material.map(swap) : swap(node.material)
  })
  return object
}

function hideByMaterialName(object, name) {
  object.traverse((node) => {
    if (!node.isMesh) return
    const materials = Array.isArray(node.material) ? node.material : [node.material]
    if (materials.some((material) => material?.name === name)) node.visible = false
  })
}

function createRamTemplate(scene, glow) {
  const source = scene.getObjectByName('Ram_Stick_1')
  const stick = source.clone(true)
  stick.updateMatrixWorld(true)
  const box = new Box3().setFromObject(stick)
  const center = box.getCenter(new Vector3())
  stick.position.sub(center)

  const cache = new Map()
  stick.traverse((node) => {
    if (!node.isMesh) return
    const swap = (material) => {
      if (!cache.has(material.uuid)) {
        cache.set(material.uuid, tuneMaterial(material, 'ram', glow))
      }
      return cache.get(material.uuid)
    }
    node.material = Array.isArray(node.material) ? node.material.map(swap) : swap(node.material)
  })
  return stick
}

function createCooler(glow) {
  const cooler = new Group()
  cooler.name = 'cooler'
  const housing = new MeshStandardMaterial({
    color: '#151925',
    metalness: 0.55,
    roughness: 0.32,
    envMapIntensity: 1.1,
  })
  const bracket = new MeshStandardMaterial({
    color: '#252b3b',
    metalness: 0.8,
    roughness: 0.28,
    envMapIntensity: 1.25,
  })
  const bezel = new MeshStandardMaterial({
    color: '#2c3346',
    metalness: 0.85,
    roughness: 0.2,
    envMapIntensity: 1.35,
  })
  const face = new MeshStandardMaterial({
    color: '#080b14',
    metalness: 0.65,
    roughness: 0.08,
    envMapIntensity: 1.7,
  })
  const tube = new MeshStandardMaterial({
    color: '#39435b',
    metalness: 0.4,
    roughness: 0.32,
    envMapIntensity: 1.25,
  })
  const ringBlue = new MeshStandardMaterial({
    color: '#0c1545',
    emissive: '#4f6cff',
    emissiveIntensity: 0,
    metalness: 0.3,
    roughness: 0.25,
    envMapIntensity: 1,
    toneMapped: false,
  })
  const ringViolet = new MeshStandardMaterial({
    color: '#1b1145',
    emissive: '#8f6bff',
    emissiveIntensity: 0,
    metalness: 0.3,
    roughness: 0.25,
    envMapIntensity: 1,
    toneMapped: false,
  })
  trackGlow(glow.cooler, ringBlue, 1.25)
  trackGlow(glow.cooler, ringViolet, 1.05)

  const addCylinder = (radius, height, x, material, segments = 40) => {
    const mesh = new Mesh(new CylinderGeometry(radius, radius, height, segments), material)
    mesh.rotation.z = Math.PI / 2
    mesh.position.x = x
    cooler.add(mesh)
    return mesh
  }
  addCylinder(0.041, 0.006, 0.0175, bracket)
  addCylinder(0.036, 0.03, 0, housing)
  addCylinder(0.024, 0.003, -0.0155, face)

  const addTorus = (radius, thickness, x, material) => {
    const mesh = new Mesh(new TorusGeometry(radius, thickness, 10, 56), material)
    mesh.rotation.y = Math.PI / 2
    mesh.position.x = x
    cooler.add(mesh)
    return mesh
  }
  addTorus(0.032, 0.0028, -0.0162, bezel)
  addTorus(0.026, 0.0024, -0.0183, ringBlue)
  addTorus(0.019, 0.0011, -0.0181, ringViolet)

  const cap = new Mesh(new CylinderGeometry(0.0045, 0.0045, 0.002, 20), ringViolet)
  cap.rotation.z = Math.PI / 2
  cap.position.x = -0.0186
  cooler.add(cap)

  const tubePaths = [
    [
      [0.004, 0.024, 0.004],
      [0.004, 0.041, 0.004],
      [0.0, 0.053, 0.034],
      [-0.008, 0.055, 0.078],
      [-0.012, 0.045, 0.118],
    ],
    [
      [0.0, 0.025, 0.02],
      [-0.003, 0.042, 0.019],
      [-0.008, 0.054, 0.048],
      [-0.016, 0.056, 0.092],
      [-0.022, 0.046, 0.132],
    ],
  ]
  tubePaths.forEach((points) => {
    const curve = new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z)))
    const mesh = new Mesh(new TubeGeometry(curve, 36, 0.0062, 10, false), tube)
    cooler.add(mesh)
  })

  const fittingGeometry = new CylinderGeometry(0.0085, 0.0085, 0.012, 16)
  const fittingA = new Mesh(fittingGeometry, bracket)
  fittingA.position.set(0.004, 0.026, 0.004)
  fittingA.rotation.x = Math.PI / 4
  cooler.add(fittingA)
  const fittingB = new Mesh(fittingGeometry, bracket)
  fittingB.position.set(0.0, 0.027, 0.02)
  fittingB.rotation.x = Math.PI / 4
  cooler.add(fittingB)

  return cooler
}

function createLightStrip() {
  const geometry = new PlaneGeometry(0.006, 0.335)
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uSweep: { value: 0 },
      uOpacity: { value: 0 },
      uBlue: { value: new Color('#5673ff') },
      uViolet: { value: new Color('#b08cff') },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uSweep;
      uniform float uOpacity;
      uniform vec3 uBlue;
      uniform vec3 uViolet;
      void main() {
        float t = vUv.y;
        vec3 grad = mix(uBlue, uViolet, smoothstep(0.0, 1.0, t));
        float position = uSweep * 1.45 - 0.2;
        float band = exp(-pow((t - position) * 6.0, 2.0));
        float idle = 0.24 + 0.07 * sin(uTime * 0.7 - t * 2.4);
        float edge = smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.7, vUv.x);
        float alpha = clamp((idle + band * 1.15) * edge * uOpacity, 0.0, 1.0);
        vec3 color = grad * (0.95 + band * 1.6) + vec3(0.22, 0.26, 0.42) * band;
        gl_FragColor = vec4(color, alpha);
      }
    `,
  })
  const mesh = new Mesh(geometry, material)
  mesh.rotation.y = -Math.PI / 2
  mesh.position.set(-0.0845, 0.27, 0.183)
  return mesh
}

function createAnchor(name, position) {
  const anchor = new Object3D()
  anchor.name = name
  anchor.position.copy(position)
  return anchor
}

export function createHeroAssembly(scenes) {
  const glow = { case: [], motherboard: [], ram: [], gpu: [], cooler: [] }
  const root = new Group()
  root.name = 'forge-hero-pc'

  const caseObject = prepareScene(scenes.pcCase, 'case', glow)
  const rearFan = caseObject.getObjectByName('Rear_Fan')
  if (rearFan) {
    let rearGlow = null
    rearFan.traverse((node) => {
      if (!node.isMesh) return
      const swap = (material) => {
        if (material?.name !== 'Fan_Glow') return material
        if (!rearGlow) {
          rearGlow = material.clone()
          rearGlow.name = 'Fan_Glow_Rear'
          rearGlow.color.set('#1b1145')
          rearGlow.emissive.set('#8f6bff')
          rearGlow.emissiveIntensity = 0
          rearGlow.toneMapped = false
          trackGlow(glow.case, rearGlow, 1.05)
        }
        return rearGlow
      }
      node.material = Array.isArray(node.material) ? node.material.map(swap) : swap(node.material)
    })
  }
  root.add(caseObject)

  const caseFans = ['Front_Fan_1', 'Front_Fan_2', 'Front_Fan_3', 'Rear_Fan']
    .map((name) => caseObject.getObjectByName(name))
    .filter(Boolean)

  const motherboard = prepareScene(scenes.motherboard, 'motherboard', glow)
  const motherboardGroup = new Group()
  motherboardGroup.position.set(0.067, 0.288, -0.006)
  motherboardGroup.rotation.set(Math.PI / 2, 0, Math.PI / 2)
  motherboardGroup.add(motherboard)
  root.add(motherboardGroup)

  const gpuObject = prepareScene(scenes.graphicsCard, 'gpu', glow)
  hideByMaterialName(gpuObject, 'Stand_Clear')
  const gpuRingMaterial = new MeshStandardMaterial({
    color: '#0c1545',
    emissive: '#4f6cff',
    emissiveIntensity: 0,
    metalness: 0.3,
    roughness: 0.25,
    envMapIntensity: 1,
    toneMapped: false,
  })
  trackGlow(glow.gpu, gpuRingMaterial, 1.15)
  ;[-0.096, 0.003, 0.102].forEach((x) => {
    const ring = new Mesh(new TorusGeometry(0.0345, 0.0017, 8, 48), gpuRingMaterial)
    ring.position.set(x, 0.0855, 0.0485)
    gpuObject.add(ring)
  })
  const gpuGroup = new Group()
  gpuGroup.rotation.set(0, -Math.PI / 2, 0)
  gpuGroup.add(gpuObject)
  const gpuMotion = {
    normal: new Vector3(-0.019, 0.118, 0.015),
    explode: new Vector3(-0.012, 0, 0),
    extra: new Vector3(-0.018, -0.008, 0.008),
  }
  gpuGroup.position.copy(gpuMotion.normal).add(gpuMotion.explode).add(gpuMotion.extra)
  root.add(gpuGroup)
  const gpuFans = ['Fan_1', 'Fan_2', 'Fan_3']
    .map((name) => gpuObject.getObjectByName(name))
    .filter(Boolean)

  const ramTemplate = createRamTemplate(scenes.ramKit, glow)
  const ramStickPositions = [0.001, 0.001]
  const ramSlotZ = [0.052, 0.071]
  const ramGroups = ramSlotZ.map((z, index) => {
    const group = new Group()
    group.rotation.set(-Math.PI / 2, 0, Math.PI / 2)
    group.add(ramTemplate.clone(true))
    group.position.set(ramStickPositions[index], 0.329, z)
    root.add(group)
    return group
  })
  const ramMotions = ramGroups.map((_, index) => ({
    normal: new Vector3(ramStickPositions[index], 0.329, ramSlotZ[index]),
    explode: new Vector3(-0.014, 0, 0),
    extra: new Vector3(-0.02, 0.011, 0.002),
  }))
  ramGroups.forEach((group, index) => {
    group.position.copy(ramMotions[index].normal).add(ramMotions[index].explode).add(ramMotions[index].extra)
  })

  const cooler = createCooler(glow)
  const coolerMotion = {
    normal: new Vector3(0.037, 0.3575, -0.0105),
    explode: new Vector3(-0.018, 0.012, 0.012),
    extra: new Vector3(-0.018, 0.01, 0.01),
  }
  cooler.position.copy(coolerMotion.normal).add(coolerMotion.explode).add(coolerMotion.extra)
  root.add(cooler)

  const strip = createLightStrip()
  root.add(strip)

  const anchorPositions = {
    gpu: new Vector3(-0.062, 0.226, 0.12),
    cpu: new Vector3(0.004, 0.39, 0.012),
    ram: new Vector3(-0.036, 0.382, 0.072),
    cooling: new Vector3(-0.026, 0.36, 0.184),
  }
  const anchors = Object.fromEntries(
    Object.entries(anchorPositions).map(([name, position]) => {
      const anchor = createAnchor(name, position)
      root.add(anchor)
      return [name, anchor]
    }),
  )

  return {
    root,
    glow,
    strip,
    anchors,
    fans: { case: caseFans, gpu: gpuFans },
    motion: {
      gpu: gpuMotion,
      cooler: coolerMotion,
      ram: ramMotions,
    },
    groups: {
      gpu: gpuGroup,
      cooler,
      ram: ramGroups,
    },
  }
}
