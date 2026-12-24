import { Box3, BufferGeometry, Matrix4, Mesh, Vector3 } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { loadedModel } from '/core3d/assets/models.js'
import { boneFrame, bonePoints, wear } from './wornGear.js'
import { accessory } from '/core3d/actor/characters/accessories.js'
import takeOff from '/core3d/actor/characters/takeOff.js'

/**
 * The pack of the SS gunner, his rolled tent quarter strapped on his rucksack, taken as a partisan's spoil (owner,
 * 2026-12-02): the materials of his model it is drawn with, without his gas mask canister below it.
 */
const packMaterials = ['mat_2-3359AD00.jpg', 'mat_8-3753F6A0.jpg']
const back = 'mixamorigSpine2'

/** Upper-back space in metres; fitting.shoulderWidth gives the source shoulders, z=0 its back. */
export const packModel = { file: 'props/captured-pack/model.glb', scale: 1, pixelated: true }
export const standaloneModels = [packModel]

export const models = [packModel]

/** The name of a worn pack, which the catalogue finds it by. */
export const wornPackName = 'Zaplenjeni ranac'

/** The pack's cloths as one geometry with a group for each, their materials, and how it was fitted on his back. */
function packOf() {
  const node = loadedModel(packModel).getObjectByProperty('name', 'Zaplenjeni_ranac')
  const parts = node.children.filter(child => child.isMesh)
  const geometry = mergeGeometries(parts.map(part => part.geometry.clone().applyMatrix4(part.matrix)), true)
  return { geometry, materials: parts.map(part => part.material), fitting: node.userData.fitting }
}

/** How far back the back of `skin` is, the least +Z of its upper back, and how wide its shoulders, in `frame`. */
const span = (skin, frame) => {
  const toFrame = frame.clone().invert()
  const place = name => skin.skeleton.bones.find(bone => bone.name === name).getWorldPosition(new Vector3())
  return { width: place('mixamorigLeftArm').distanceTo(place('mixamorigRightArm')),
    back: Math.min(...bonePoints(skin, back, { posed: true }).map(point => point.applyMatrix4(toFrame).z)) }
}

/**
 * The SS gunner's pack on the back of the Mixamo figure `mesh`, moved by its upper back: as much smaller or bigger as
 * its shoulders are than his, laid on its back where his lay on his; then moved `up` and `forward` by so many metres
 * and made `size` times as big about its middle, as `tunePack` moves it; the pack worn.
 */
export function wearPack(mesh, shift = {}) {
  const skin = mesh.getObjectByProperty('isSkinnedMesh', true)
  mesh.updateMatrixWorld(true)
  const { geometry, materials, fitting } = packOf()
  const pack = new Mesh(geometry, materials)
  pack.castShadow = true
  const herFrame = boneFrame(skin.skeleton.bones.find(({ name }) => name === back))
  const ours = span(skin, herFrame)
  const scale = ours.width / fitting.shoulderWidth
  const onHer = herFrame.multiply(new Matrix4().makeTranslation(0, 0, ours.back))
    .multiply(new Matrix4().makeScale(scale, scale, scale))
    .multiply(new Matrix4().makeTranslation(0, 0, -fitting.back))
  wear(skin, back, pack, onHer)
  pack.name = wornPackName
  pack.updateMatrix()
  geometry.computeBoundingBox()
  pack.userData.worn = { seat: shift, position: pack.position.clone(), scale: pack.scale.clone(),
    center: geometry.boundingBox.getCenter(new Vector3()).applyMatrix4(pack.matrix) }
  tunePack(pack, shift)
  return pack
}

/**
 * Sets the worn `pack` `size` times as big as fitted, about its middle, and `up` and `forward` of where it was fitted
 * by so many metres, along the back that wears it.
 */
export function tunePack(pack, { size = 1, up = 0, forward = 0 } = {}) {
  const { position, scale, center } = pack.userData.worn
  const metre = 1 / pack.parent.getWorldScale(new Vector3()).x
  pack.position.copy(position).sub(center).multiplyScalar(size).add(center).add(new Vector3(0, up, forward).multiplyScalar(metre))
  pack.scale.copy(scale).multiplyScalar(size)
}

/** The worn `pack` moved by `size`, `up` and `forward` from where its seat put it, as the catalogue tries it. */
export function tuneWornPack(pack, { size = 1, up = 0, forward = 0 }) {
  const { size: fitted = 1, up: raised = 0, forward: ahead = 0 } = pack.userData.worn.seat
  tunePack(pack, { size: fitted * size, up: raised + up, forward: ahead + forward })
}

/** The pack as an accessory, laid on the back by `seat`, as `wearPack` takes it. */
export const packOn = (seat = {}) => accessory('ranac', 'Ranac', models, mesh => wearPack(mesh, seat))

const own = new WeakMap()

/**
 * The SS gunner's own pack, taken off the back of his figure `mesh` and worn on his upper back where it was, so that it
 * is put on and off and moved as the partisans' spoil is (owner, 2026-12-06): `tuneWornPack` moves it. Put back on, it
 * is the same pack where it was left.
 */
export function wearOwnPack(mesh) {
  const skin = mesh.getObjectByProperty('isSkinnedMesh', true)
  const bone = skin.skeleton.bones.find(({ name }) => name === back)
  if (own.has(skin)) {
    bone.add(own.get(skin))
    return own.get(skin)
  }
  const { geometry } = skin
  const pack = new BufferGeometry()
  pack.setIndex(geometry.index)
  for (const [name, attribute] of Object.entries(geometry.attributes)) pack.setAttribute(name, attribute)
  const middle = new Box3(), point = new Vector3()
  for (const group of geometry.groups) {
    if (!packMaterials.includes(skin.material[group.materialIndex].name)) continue
    pack.addGroup(group.start, group.count, group.materialIndex)
    for (let i = group.start; i < group.start + group.count; i++)
      middle.expandByPoint(point.fromBufferAttribute(geometry.attributes.position, geometry.index ? geometry.index.getX(i) : i))
  }
  pack.boundingSphere = geometry.boundingSphere
  const worn = new Mesh(pack, skin.material)
  worn.castShadow = skin.castShadow
  worn.name = wornPackName
  // off his back before it is on it, which takeOff would bare too
  takeOff(mesh, packMaterials)
  // where its points are drawn now, as his upper back moves them, as all of the pack's points are on it
  mesh.updateMatrixWorld(true)
  const inverse = skin.skeleton.boneInverses[skin.skeleton.bones.indexOf(bone)]
  wear(skin, back, worn, new Matrix4().multiplyMatrices(skin.matrixWorld, skin.bindMatrixInverse)
    .multiply(bone.matrixWorld).multiply(inverse).multiply(skin.bindMatrix))
  worn.updateMatrix()
  worn.userData.worn = { seat: {}, position: worn.position.clone(), scale: worn.scale.clone(),
    center: middle.getCenter(new Vector3()).applyMatrix4(worn.matrix) }
  own.set(skin, worn)
  return worn
}
