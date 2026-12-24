import { PlaneGeometry, Vector3 } from 'three'

const slope = new Vector3()

/**
 * Level ground `width` by `depth` metres about `centre`, in `segments` by `depthSegments` squares, each vertex raised
 * to `height(x, z)`. With `step`, a vertex's normal comes from the heights `step` metres on either side, not from its
 * triangles, so neighbouring pieces of one ground meet without a seam of light.
 */
export function heightfield({ width, depth = width, segments, depthSegments = segments, centre = { x: 0, z: 0 }, height, step }) {
  const geometry = new PlaneGeometry(width, depth, segments, depthSegments).rotateX(-Math.PI / 2)
    .translate(centre.x, 0, centre.z)
  const { position, normal } = geometry.attributes
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), z = position.getZ(i)
    position.setY(i, height(x, z))
    if (!step) continue
    slope.set(height(x - step, z) - height(x + step, z), 2 * step, height(x, z - step) - height(x, z + step)).normalize()
    normal.setXYZ(i, slope.x, slope.y, slope.z)
  }
  if (!step) geometry.computeVertexNormals()
  return geometry
}
