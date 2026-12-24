import * as THREE from 'three'
import { outfitTexture } from '/core3d/actor/characters/dressFighter.js'

const textures = new Map()
const layers = new WeakMap()
const vector = (x, y, z) => new THREE.Vector3(x, y, z)

/**
 * The depth, from the badge's middle along the way it faces, of the plane of a triangle whose corners are `places`
 * (across and up as shares of the badge, and depth), under the point of the badge nearest the triangle's middle.
 */
function depthUnder(places) {
  const [[u0, v0, d0], [u1, v1, d1], [u2, v2, d2]] = places
  const area = (u1 - u0) * (v2 - v0) - (u2 - u0) * (v1 - v0)
  if (Math.abs(area) < 1e-9) return Infinity
  const clamp = value => Math.min(1, Math.max(0, value))
  const u = clamp((u0 + u1 + u2) / 3) - u0, v = clamp((v0 + v1 + v2) / 3) - v0
  const a = (u * (v2 - v0) - v * (u2 - u0)) / area, b = (v * (u1 - u0) - u * (v1 - v0)) / area
  return d0 + a * (d1 - d0) + b * (d2 - d0)
}

/**
 * The geometry of `badge` on `source`, a figure's geometry in its bind pose: a copy of the triangles of its materials
 * `onMaterials` under the badge, whose normals face it and whose planes pass within its depth from `at` under it, so
 * that a large triangle of a curved sleeve counts though its corners lie far off, with the badge's picture laid on them
 * straight from where it faces. The triangles keep their skinning, so the badge
 * moves with the cloth.
 */
function badgeGeometry(source, onMaterials, badge) {
  const at = vector(...badge.at), facing = vector(...badge.facing).normalize()
  const up = vector(...badge.up).projectOnPlane(facing).normalize()
  const across = new THREE.Vector3().crossVectors(up, facing)
  const { position, normal, skinIndex, skinWeight } = source.attributes
  const corners = []
  const offset = new THREE.Vector3(), turned = new THREE.Vector3()
  // a figure of one material has no groups: all of its triangles are of that material
  const groups = source.groups.length ? source.groups
    : [{ start: 0, count: (source.index ?? source.attributes.position).count, materialIndex: 0 }]
  for (const group of groups) {
    if (!onMaterials.has(group.materialIndex)) continue
    for (let i = group.start; i < group.start + group.count; i += 3) {
      const triangle = [i, i + 1, i + 2].map(n => source.index ? source.index.getX(n) : n)
      const places = triangle.map(vertex => {
        offset.fromBufferAttribute(position, vertex).sub(at)
        return [offset.dot(across) / badge.width + .5, offset.dot(up) / badge.height + .5, offset.dot(facing)]
      })
      const facingIt = triangle.every(vertex => turned.fromBufferAttribute(normal, vertex).dot(facing) > .2)
      const near = Math.abs(depthUnder(places)) < badge.depth
      const over = [0, 1].every(axis => Math.min(...places.map(place => place[axis])) < 1
        && Math.max(...places.map(place => place[axis])) > 0)
      if (facingIt && near && over) corners.push(...triangle.map((vertex, n) => [vertex, places[n]]))
    }
  }
  const geometry = new THREE.BufferGeometry()
  for (const [name, attribute] of Object.entries({ position, normal, skinIndex, skinWeight })) {
    const values = new attribute.array.constructor(corners.length * attribute.itemSize)
    corners.forEach(([vertex], n) => {
      for (let item = 0; item < attribute.itemSize; item++)
        values[n * attribute.itemSize + item] = attribute.array[vertex * attribute.itemSize + item]
    })
    geometry.setAttribute(name, new THREE.BufferAttribute(values, attribute.itemSize, attribute.normalized))
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(corners.flatMap(([, [u, v]]) => [u, v])), 2))
  return geometry
}

/** The material of `badge`, lit as `cloth` is, its picture sharp, drawn over the cloth without flickering. */
function badgeMaterial(cloth, badge) {
  const map = outfitTexture(badge.picture, null, textures)
  map.magFilter = THREE.NearestFilter
  // a smaller copy of a small badge blurs its clear surroundings into it, so that it fades to a trace where shown small
  map.minFilter = THREE.NearestFilter
  map.generateMipmaps = false
  // a name of its own, as a dress that follows puts its pictures on materials by their names
  return Object.assign(cloth.clone(), {
    name: `insignia ${badge.picture}`, map, alphaTest: .5, transparent: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4,
  })
}

/**
 * The figure `mesh` wearing `badges`, each a picture sewn or painted on its cloth: the materials it lies on (`on`,
 * their names), its middle on the cloth (`at`), the way it faces and its up (`facing`, `up`), its size and the depth
 * of cloth it may cover (`width`, `height`, `depth`), all in the bind pose of the figure's geometry, and its picture,
 * under the soldiers' models (`picture`), with clear pixels around it. Each badge's layer is made once for every
 * figure that shares the geometry.
 */
export default function wearInsignia(mesh, badges) {
  const skins = []
  mesh.traverse(part => {
    if (part.isSkinnedMesh) skins.push(part)
  })
  for (const skin of skins) {
    const materials = [].concat(skin.material)
    if (!layers.has(skin.geometry)) layers.set(skin.geometry, new Map())
    const made = layers.get(skin.geometry)
    for (const badge of badges) {
      const onMaterials = new Set(materials.flatMap((material, index) => badge.on.includes(material.name) ? [index] : []))
      if (!onMaterials.size) continue
      if (!made.has(badge))
        made.set(badge, [badgeGeometry(skin.geometry, onMaterials, badge), badgeMaterial(materials[[...onMaterials][0]], badge)])
      const layer = new THREE.SkinnedMesh(...made.get(badge))
      layer.name = `insignia ${badge.picture}`
      layer.position.copy(skin.position)
      layer.quaternion.copy(skin.quaternion)
      layer.scale.copy(skin.scale)
      Object.assign(layer, { castShadow: skin.castShadow, receiveShadow: skin.receiveShadow, frustumCulled: skin.frustumCulled })
      layer.bind(skin.skeleton, skin.bindMatrix)
      skin.parent.add(layer)
    }
  }
}
