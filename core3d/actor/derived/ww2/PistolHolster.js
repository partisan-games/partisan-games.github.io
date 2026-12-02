import { Box3, BufferGeometry, Float32BufferAttribute, Matrix4, Mesh, Quaternion, Vector3 } from 'three'
import { loadedModel } from '/core3d/assets/models.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'
import { partisanModel } from './Partisan.js'
import { partisanOutfits } from './sutjeskaLook.js'
import { bonePoints, faceOf, wear } from './wornGear.js'

// the holster is the largest piece of the uniform's material drawn from this part of its texture, on his right hip
const holsterMaterial = '_1___Default'
const holsterTexture = { left: .86, top: .36, right: .99, bottom: .59 }
const hips = 'mixamorigHips'
// how wide a belt is, in metres
const belt = .04

export const models = [partisanModel]

/** The name of a holster on a belt, which the catalogue finds it by. */
export const wornHolsterName = 'Futrola za pištolj'

/** The triangles of `geometry` drawn with `material` from the holster's part of the texture, as lists of corners. */
function holsterTriangles(geometry, materials) {
  const { index, groups } = geometry
  const uv = geometry.getAttribute('uv')
  const triangles = []
  for (const { start, count, materialIndex } of groups) {
    if (materials[materialIndex].name !== holsterMaterial) continue
    for (let i = start; i < start + count; i += 3) {
      const corners = [i, i + 1, i + 2].map(n => index ? index.getX(n) : n)
      const u = corners.reduce((sum, corner) => sum + uv.getX(corner), 0) / 3
      const v = 1 - corners.reduce((sum, corner) => sum + uv.getY(corner), 0) / 3
      const { left, top, right, bottom } = holsterTexture
      if (u > left && u < right && v > top && v < bottom) triangles.push(corners)
    }
  }
  return triangles
}

/** The largest of `triangles` that share corners, by where their corners are in `position`. */
function largestPiece(triangles, position) {
  const parent = triangles.map((_, i) => i)
  const root = i => {
    if (parent[i] !== i) parent[i] = root(parent[i])
    return parent[i]
  }
  const first = new Map()
  triangles.forEach((corners, i) => corners.forEach(corner => {
    const at = [0, 1, 2].map(k => position.getComponent(corner, k).toFixed(4)).join()
    if (first.has(at)) parent[root(i)] = root(first.get(at))
    else first.set(at, i)
  }))
  const pieces = new Map()
  triangles.forEach((corners, i) => pieces.set(root(i), [...pieces.get(root(i)) ?? [], corners]))
  return [...pieces.values()].reduce((most, piece) => piece.length > most.length ? piece : most, [])
}

/** The geometry of `triangles` of `geometry`. */
function geometryOf(triangles, geometry) {
  const names = ['position', 'normal', 'uv'].filter(name => geometry.getAttribute(name))
  const out = new BufferGeometry()
  for (const name of names) {
    const { array, itemSize } = geometry.getAttribute(name)
    const values = triangles.flat().flatMap(corner => Array.from(array.subarray(corner * itemSize, (corner + 1) * itemSize)))
    out.setAttribute(name, new Float32BufferAttribute(values, itemSize))
  }
  return out
}

/** Koča's figure in his wool uniform, its skinned mesh, and his pistol holster, still in his own points. */
function partisanHolster() {
  const figure = loadedModel(partisanModel).clone(true)
  dressFighter(figure, partisanOutfits.wool)
  const skin = figure.getObjectByProperty('isSkinnedMesh', true)
  const materials = [].concat(skin.material)
  const position = skin.geometry.getAttribute('position')
  const piece = largestPiece(holsterTriangles(skin.geometry, materials), position)
  const holster = new Mesh(geometryOf(piece, skin.geometry), materials.find(({ name }) => name === holsterMaterial))
  holster.castShadow = true
  return { figure, skin, holster }
}

/**
 * Koča's pistol holster on the belt of the Mixamo figure `mesh`, moved by her hips: `around` radians from her front
 * towards her left side, or her right below zero, its top `above` metres above her waist, turned so that the side it
 * shows on his hip shows on hers; the holster worn.
 */
export function wearHolster(mesh, { around, above = 0 }) {
  const { figure, skin: his, holster } = partisanHolster()
  const skin = mesh.getObjectByProperty('isSkinnedMesh', true)
  figure.updateMatrixWorld(true)
  mesh.updateMatrixWorld(true)
  const points = Array.from({ length: holster.geometry.getAttribute('position').count },
    (_, i) => new Vector3().fromBufferAttribute(holster.geometry.getAttribute('position'), i).applyMatrix4(his.matrixWorld))
  const box = new Box3().setFromPoints(points)
  const center = box.getCenter(new Vector3())
  const hisHips = his.skeleton.bones.find(bone => bone.name === hips).getWorldPosition(new Vector3())
  const hisOut = center.clone().sub(hisHips).setY(0).normalize()
  // how thick it is out from his hip
  const thick = Math.max(...points.map(point => point.dot(hisOut))) - Math.min(...points.map(point => point.dot(hisOut)))
  const herPoints = bonePoints(skin, hips, { posed: true })
  const waist = new Box3().setFromPoints(herPoints).max.y
  const place = name => skin.skeleton.bones.find(bone => bone.name === name).getWorldPosition(new Vector3())
  const face = faceOf(skin)
  const left = place('mixamorigLeftUpLeg').sub(place('mixamorigRightUpLeg')).setY(0).normalize()
  const out = face.clone().multiplyScalar(Math.cos(around)).addScaledVector(left, Math.sin(around))
  // the belt holds it on the outside of her waist, whatever her hip is like below
  const hip = herPoints.filter(({ y }) => Math.abs(y - (waist - belt)) < belt)
    .reduce((most, point) => point.dot(out) > most.dot(out) ? point : most)
  const at = hip.clone().setY(waist + above - (box.max.y - box.min.y) / 2).addScaledVector(out, thick / 2)
  const turn = new Quaternion().setFromUnitVectors(hisOut, out)
  const onHer = new Matrix4().makeTranslation(at.x, at.y, at.z).multiply(new Matrix4().makeRotationFromQuaternion(turn))
    .multiply(new Matrix4().makeTranslation(-center.x, -center.y, -center.z)).multiply(his.matrixWorld)
  holster.name = wornHolsterName
  wear(skin, hips, holster, onHer)
  return holster
}
