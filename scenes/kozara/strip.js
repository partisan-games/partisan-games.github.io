import * as THREE from 'three'

/** Metres between two samples of the land under a strip, and how high over it the strip lies. */
export const strip = { step: 30, lift: .3 }

/**
 * A flat band `width` metres wide on `land`, along the straight line from `from` to `to` (places), lying on the ground
 * sample by sample: the road a column drives on, or a railway's bed.
 */
export default function stripOn(land, from, to, width, color) {
  return stripBetween(land, land.place(from), land.place(to), width, color)
}

/** The band of `stripOn` from `start` to `end`, points on the land, as the base's runway is drawn. */
export function stripBetween(land, start, end, width, color) {
  const length = Math.hypot(end.x - start.x, end.z - start.z), count = Math.ceil(length / strip.step)
  const along = { x: (end.x - start.x) / length, z: (end.z - start.z) / length }
  const across = { x: -along.z * width / 2, z: along.x * width / 2 }
  const points = []
  for (let i = 0; i <= count; i++) {
    const d = Math.min(length, i * strip.step), x = start.x + along.x * d, z = start.z + along.z * d
    for (const side of [-1, 1]) {
      const px = x + across.x * side, pz = z + across.z * side
      points.push(px, land.heightAt(px, pz) + strip.lift, pz)
    }
  }
  const index = []
  for (let i = 0; i < count; i++) index.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2)
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  const material = new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.receiveShadow = true
  return mesh
}
