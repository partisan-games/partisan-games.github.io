import weld from '/core3d/geometry/weld.js'

// Cache copies by source geometry; source meshes, attributes and material slots stay untouched.
const grouped = new WeakMap(), welded = new WeakMap()

function groupMaterials(source) {
  if (grouped.has(source)) return grouped.get(source)
  const batches = new Map()
  for (const group of source.groups) {
    if (!batches.has(group.materialIndex)) batches.set(group.materialIndex, [])
    const indices = batches.get(group.materialIndex)
    for (let i = group.start; i < group.start + group.count; i++) indices.push(source.index ? source.index.getX(i) : i)
  }
  const geometry = source.clone(), index = []
  // a look that reshapes the loaded vertices starts again from `source`
  geometry.userData = { ...source.userData, source: source.userData.source ?? source }
  geometry.clearGroups()
  for (const [material, indices] of batches) {
    geometry.addGroup(index.length, indices.length, material)
    for (const vertex of indices) index.push(vertex)
  }
  geometry.setIndex(index)
  grouped.set(source, geometry)
  return geometry
}

/** The skin `source` with every vertex once, as made for the first figure that wears it. */
function weldVertices(source) {
  if (!welded.has(source)) {
    const geometry = weld(source)
    if (geometry) geometry.userData = { ...source.userData, source: source.userData.source ?? source }
    welded.set(source, geometry ?? source)
  }
  return welded.get(source)
}

/**
 * Reduce the material submissions and the vertices of this figure, without simplifying its triangles or changing its
 * bones, once it is dressed: its dress reads it as made.
 */
export default function optimizeGeometry(figure) {
  figure.traverse(part => {
    if (!part.isMesh) return
    if (part.isSkinnedMesh) part.geometry = weldVertices(part.geometry)
    const { geometry, material } = part
    // Opaque triangles may be regrouped by their material, once a material is drawn in more than one run, as pieces
    // given one material when the model was made. Transparent draw order must remain intact.
    if (Array.isArray(material) && material.every(item => !item.transparent) &&
      new Set(geometry.groups.map(({ materialIndex }) => materialIndex)).size < geometry.groups.length &&
      geometry.drawRange.start === 0 && geometry.drawRange.count === Infinity)
      part.geometry = groupMaterials(geometry)
  })
}
