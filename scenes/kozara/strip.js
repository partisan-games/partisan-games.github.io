import * as THREE from 'three'

/** A short field marker following the visible terrain, sampled every 5 metres. */
export function stripShape(land, start, end, width, lift) {
  const length = Math.hypot(end.x - start.x, end.z - start.z), count = Math.ceil(length / 5)
  const along = { x: (end.x - start.x) / length, z: (end.z - start.z) / length }
  const across = { x: -along.z * width / 2, z: along.x * width / 2 }
  const points = []
  for (let i = 0; i <= count; i++) {
    const d = length * i / count, x = start.x + along.x * d, z = start.z + along.z * d
    for (const side of [-1, 1]) {
      const px = x + across.x * side, pz = z + across.z * side
      points.push(px, land.surfaceAt(px, pz) + lift, pz)
    }
  }
  const index = []
  for (let i = 0; i < count; i++) index.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2)
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}
