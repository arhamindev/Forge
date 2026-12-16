import { useMemo } from 'react'
import { Box3, Vector3 } from 'three'

export default function HardwareModel({ scene, shadows = true }) {
  const { clone, unitScale, center } = useMemo(() => {
    const object = scene.clone(true)
    object.updateMatrixWorld(true)
    const box = new Box3().setFromObject(object)
    const size = box.getSize(new Vector3())
    const middle = box.getCenter(new Vector3())
    const maxDimension = Math.max(size.x, size.y, size.z) || 1
    object.traverse((child) => {
      if (!child.isMesh) return
      child.castShadow = shadows
      child.receiveShadow = shadows
    })
    return { clone: object, unitScale: 1 / maxDimension, center: middle }
  }, [scene, shadows])

  return (
    <group scale={unitScale}>
      <group position={[-center.x, -center.y, -center.z]}>
        <primitive object={clone} />
      </group>
    </group>
  )
}
