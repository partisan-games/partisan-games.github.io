import { DoubleSide } from 'three'

/**
 * The figure `mesh` drawn from inside too, on its own copies of its materials, for a model with faces turned inside
 * out or open where its inside would show: a woman's hair, a shell of her body's material, from under her cap, or the
 * insides of a rifleman's boots and pouches (owner, 2026-12-02).
 */
export default function drawBothSides(mesh) {
  mesh.traverse(part => {
    if (!part.isMesh) return
    const inside = material => Object.assign(material.clone(), { side: DoubleSide })
    part.material = Array.isArray(part.material) ? part.material.map(inside) : inside(part.material)
  })
}
