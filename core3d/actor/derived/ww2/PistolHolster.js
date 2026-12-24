import { Box3, Group, Matrix4, Mesh, Quaternion, Vector3 } from 'three'
import { loadedModel } from '/core3d/assets/models.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'
import { kocaClothOnce } from './PartisanCap.js'
import { partisanOutfits } from './sutjeskaLook.js'
import { bonePoints, faceOf, wear } from './wornGear.js'

const hips = 'mixamorigHips'
// how wide a belt is, in metres
const belt = .04

/**
 * Koča's pistol holster, cut once from his figure (`partisan`) so that a figure wearing it never downloads all of him:
 * in his model's points, with where his figure holds them (`figureMatrix`) and where his hips are (`hips`).
 */
export const holsterModel = { file: 'character/soldier/pistol-holster/model.glb', scale: 1 }
export const models = [holsterModel]

/** The name of a holster on a belt, which the catalogue finds it by. */
export const wornHolsterName = 'Futrola za pištolj'

/** Koča's pistol holster in his wool uniform, still in his own points, with where his figure holds them and his hips. */
function partisanHolster() {
  const source = loadedModel(holsterModel).getObjectByProperty('isMesh', true)
  const { figureMatrix, hips: hisHips } = source.userData
  const holster = new Mesh(source.geometry, kocaClothOnce())
  dressFighter(new Group().add(holster), partisanOutfits.wool)
  holster.castShadow = true
  return { holster, hisMatrix: new Matrix4().fromArray(figureMatrix), hisHips: new Vector3(...hisHips) }
}

/**
 * Koča's pistol holster on the belt of the Mixamo figure `mesh`, moved by her hips: `around` radians from her front
 * towards her left side, or her right below zero, its top `above` metres above her waist, turned so that the side it
 * shows on his hip shows on hers; the holster worn.
 */
export function wearHolster(mesh, { around, above = 0 }) {
  const { holster, hisMatrix, hisHips } = partisanHolster()
  const skin = mesh.getObjectByProperty('isSkinnedMesh', true)
  mesh.updateMatrixWorld(true)
  const points = Array.from({ length: holster.geometry.getAttribute('position').count },
    (_, i) => new Vector3().fromBufferAttribute(holster.geometry.getAttribute('position'), i).applyMatrix4(hisMatrix))
  const box = new Box3().setFromPoints(points)
  const center = box.getCenter(new Vector3())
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
    .multiply(new Matrix4().makeTranslation(-center.x, -center.y, -center.z)).multiply(hisMatrix)
  holster.name = wornHolsterName
  wear(skin, hips, holster, onHer)
  return holster
}
