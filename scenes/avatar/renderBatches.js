import { Float32BufferAttribute, Mesh } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/** Draw static cubes together without changing their scatter, colours, outlines or original collision meshes. */
export default function cubeBatches(boxes) {
  if (!boxes.length) return []
  const material = boxes[0].material.clone()
  material.color.set(0xffffff)
  material.vertexColors = true
  const groups = Map.groupBy(boxes, ({ position }) => `${Math.floor(position.x / 50)} ${Math.floor(position.z / 50)}`)
  return [...groups.values()].map(group => {
    const pieces = group.map(box => {
      box.updateMatrix()
      const geometry = box.geometry.clone().applyMatrix4(box.matrix)
      const colours = new Float32Array(geometry.attributes.position.count * 3)
      const { r, g, b } = box.material.color
      for (let i = 0; i < colours.length; i += 3) colours.set([r, g, b], i)
      geometry.setAttribute('color', new Float32BufferAttribute(colours, 3))
      // Raycasting uses the original mesh even while its drawing is hidden.
      box.visible = false
      return geometry
    })
    const geometry = mergeGeometries(pieces)
    pieces.forEach(piece => piece.dispose())
    geometry.computeBoundingSphere()
    const mesh = new Mesh(geometry, material)
    mesh.name = 'AvatarCubes'
    mesh.castShadow = mesh.receiveShadow = true
    return mesh
  })
}
