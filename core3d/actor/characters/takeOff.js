import { BufferGeometry } from 'three'

const bared = new WeakMap()

/**
 * The figure `mesh` without the faces of its materials named in `parts`, on a geometry that shares the original's
 * points, made once for every figure that shares the original.
 */
export default function takeOff(mesh, parts) {
  mesh.traverse(part => {
    if (!part.isMesh || !Array.isArray(part.material)) return
    const off = part.material.flatMap((material, index) => parts.includes(material.name) ? [index] : [])
    if (!off.length) return
    if (!bared.has(part.geometry)) bared.set(part.geometry, new Map())
    const made = bared.get(part.geometry)
    const key = off.join()
    if (!made.has(key)) {
      const bare = new BufferGeometry()
      bare.setIndex(part.geometry.index)
      for (const [name, attribute] of Object.entries(part.geometry.attributes)) bare.setAttribute(name, attribute)
      for (const group of part.geometry.groups)
        if (!off.includes(group.materialIndex)) bare.addGroup(group.start, group.count, group.materialIndex)
      made.set(key, bare)
    }
    part.geometry = made.get(key)
  })
}
