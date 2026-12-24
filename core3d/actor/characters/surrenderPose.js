import * as THREE from 'three'

const worldPosition = new THREE.Vector3()
const childPosition = new THREE.Vector3()
const currentDirection = new THREE.Vector3()
const worldRotation = new THREE.Quaternion()
const parentRotation = new THREE.Quaternion()
const facingRotation = new THREE.Quaternion()
const correction = new THREE.Quaternion()
const direction = new THREE.Vector3()
const animated = new THREE.Quaternion()
const left = new THREE.Vector3()
const up = new THREE.Vector3()
const ahead = new THREE.Vector3()
const otherShoulder = new THREE.Vector3()
const axis = new THREE.Vector3()
const thumb = new THREE.Vector3()
const matrix = new THREE.Matrix4()
const parentMatrix = new THREE.Matrix4()

/**
 * How a soldier gives himself up, as shares of out to his side, up and ahead: his upper arms out to the sides a little
 * above his shoulders and a little forward, his elbows bent at about a right angle so his forearms stand upright and his
 * hands are up beside his head, open, palms ahead (owner: arms straight up looked unnatural). He raises them over
 * `raise` seconds.
 */
export const surrender = { upper: [.85, .42, .3], forearm: [.06, .99, .1], raise: .5 }

/** Turns `bone` so its `child` lies along `target`, by `weight` of the way from the pose its animation gave it. */
function pointBone(bone, child, target, weight) {
  bone.getWorldPosition(worldPosition)
  child.getWorldPosition(childPosition)
  turnBone(bone, currentDirection.subVectors(childPosition, worldPosition).normalize(), target, weight)
}

/** Turns `bone` in the world so the unit `from` goes to the unit `to`, by `weight` of the way from its animated pose. */
function turnBone(bone, from, to, weight) {
  animated.copy(bone.quaternion)
  correction.setFromUnitVectors(from, to)
  bone.getWorldQuaternion(worldRotation).premultiply(correction)
  bone.parent.getWorldQuaternion(parentRotation).invert()
  bone.quaternion.copy(parentRotation.multiply(worldRotation))
  if (weight < 1) bone.quaternion.slerpQuaternions(animated, bone.quaternion, weight)
  bone.updateWorldMatrix(false, true)
}

/** How far up his hands are `time` seconds after he gave up, from 0 to 1, easing in and out. */
export const surrenderWeight = time => {
  const share = Math.min(1, Math.max(0, time / surrender.raise))
  return share * share * (3 - 2 * share)
}

/** Points `bone` at its `child` along `[out, rise, forward]` of `surrender`, out to the side `outward`. */
function pointAlong(bone, child, [out, rise, forward], outward, weight) {
  direction.copy(outward).multiplyScalar(out).addScaledVector(up, rise).addScaledVector(ahead, forward).normalize()
  pointBone(bone, child, direction, weight)
}

/**
 * Raises both hands, after the current animation pose has been applied, `weight` of the way up, as `surrenderWeight`
 * gives it. His left, up and ahead are taken from his shoulders and `mesh`, whichever way his model faces.
 */
export function poseSurrender(figure, mesh, arms, weight = 1) {
  figure.updateWorldMatrix(true, true)
  const [first, second] = arms
  left.copy(first.upper.getWorldPosition(worldPosition)).sub(second.upper.getWorldPosition(otherShoulder))
    .multiplyScalar(first.side).normalize()
  up.set(0, 1, 0).applyQuaternion(mesh.getWorldQuaternion(facingRotation))
  ahead.crossVectors(left, up).normalize()
  for (const { side, upper, forearm, hand, middle, thumb: thumbBase, index, pinky, fingers } of arms) {
    const outward = otherShoulder.copy(left).multiplyScalar(side)
    pointAlong(upper, forearm, surrender.upper, outward, weight)
    pointAlong(forearm, hand, surrender.forearm, outward, weight)
    pointAlong(hand, middle, surrender.forearm, outward, weight)
    showPalm(hand, { middle, thumb: thumbBase, index, pinky }, outward, weight)
    for (const { bone, rest } of fingers) bone.quaternion.slerp(rest, weight)
    hand.updateWorldMatrix(false, true)
  }
}

/** The unit `vector` with no share along the unit `along`. */
const across = (vector, along) => vector.addScaledVector(along, -vector.dot(along)).normalize()

/**
 * Turns `hand` about its own length, from it to its `middle` finger, so its palm faces `ahead`: first its `thumb` to
 * point in, toward his head, against `outward`, which with his fingers up turns the palm ahead, then the palm, from its
 * `index` to its `pinky` knuckle, square to his front, as the thumb stands off it.
 */
function showPalm(hand, { middle, thumb: thumbBase, index, pinky }, outward, weight) {
  const knuckle = bone => bone.getWorldPosition(childPosition).sub(worldPosition)
  hand.getWorldPosition(worldPosition)
  axis.copy(knuckle(middle)).normalize()
  thumb.copy(knuckle(thumbBase))
  turnBone(hand, across(thumb, axis), across(direction.copy(outward).negate(), axis), weight)
  const knuckles = across(thumb.copy(knuckle(pinky)).sub(knuckle(index)), axis)
  // the line of its knuckles lies across his front, its pinky the way it lies now
  turnBone(hand, knuckles, across(direction.copy(outward).multiplyScalar(Math.sign(knuckles.dot(outward)) || 1), axis), weight)
}

/**
 * The pose `bone` has in its skin's bind pose, an open hand on a Mixamo figure, as its parent holds it; a fingertip the
 * skin does not bind keeps the pose it has.
 */
function restOf(bone, { bones, boneInverses }) {
  if (!bones.includes(bone) || !bones.includes(bone.parent)) return bone.quaternion.clone()
  matrix.copy(boneInverses[bones.indexOf(bone)]).invert()
  const rest = new THREE.Quaternion()
  parentMatrix.copy(boneInverses[bones.indexOf(bone.parent)]).multiply(matrix).decompose(childPosition, rest, thumb)
  return rest
}

/**
 * The bones of each arm of `figure`, a Mixamo skeleton, that `poseSurrender` raises, `side` 1 his left, with each finger
 * bone and the open pose it has in the skin's bind pose.
 */
export function surrenderArms(figure) {
  let skeleton
  figure.traverse(part => {
    if (part.isSkinnedMesh && part.skeleton.bones.some(bone => bone.name.endsWith('LeftHand'))) skeleton ??= part.skeleton
  })
  return ['Left', 'Right'].map(side => {
    const hand = figure.getObjectByName(`mixamorig${side}Hand`)
    const fingers = []
    hand.traverse(bone => {
      if (bone !== hand) fingers.push({ bone, rest: restOf(bone, skeleton) })
    })
    return {
      side: side === 'Left' ? 1 : -1,
      upper: figure.getObjectByName(`mixamorig${side}Arm`),
      forearm: figure.getObjectByName(`mixamorig${side}ForeArm`),
      hand,
      middle: figure.getObjectByName(`mixamorig${side}HandMiddle1`),
      thumb: figure.getObjectByName(`mixamorig${side}HandThumb1`),
      index: figure.getObjectByName(`mixamorig${side}HandIndex1`),
      pinky: figure.getObjectByName(`mixamorig${side}HandPinky1`),
      fingers,
    }
  })
}
