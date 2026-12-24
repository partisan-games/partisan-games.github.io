import * as THREE from 'three'
import { loadedModel } from '/core3d/assets/models.js'

const up = new THREE.Vector3(0, 1, 0), origin = new THREE.Vector3()
const forward = new THREE.Vector3(), side = new THREE.Vector3(), back = new THREE.Vector3(), basis = new THREE.Matrix4()
const place = new THREE.Vector3(), ground = new THREE.Vector3(), foreEnd = new THREE.Vector3()
const stand = new THREE.Quaternion(), unBore = new THREE.Quaternion()

/** The point between the thumb and index of `hand`, in its own coordinates, where it is whatever the fingers do. */
export function palmOf(figure, hand, side, finger = 'Index1') {
  const joint = name => hand.worldToLocal((figure.getObjectByName(`mixamorig${side}Hand${name}`) ?? hand)
    .getWorldPosition(new THREE.Vector3()))
  return joint('Thumb1').lerp(joint(finger), .5)
}

/**
 * A gun of `weaponModels` in both hands of a Mixamo `figure`: its grip between the thumb and index of the right hand,
 * pointed at the left hand, whose fingers its fore-end meets as far along it as the hands are apart, at its real
 * length whatever the figure's scale. `fitHands` keeps it so after the figure's bones move, unless the left hand holds
 * it alone (`holdLeft`), as while the right throws a grenade, or upright at its side (`holdUpright`), as while the right
 * salutes.
 */
export default class TwoHandedGrip {
  constructor(figure, weapon) {
    this.weapon = weapon
    const prop = loadedModel(weapon).clone()
    const bounds = new THREE.Box3().setFromObject(prop)
    const size = bounds.getSize(new THREE.Vector3())
    const mount = weapon.hold
    const anchor = a => new THREE.Vector3().fromArray(a).multiply(size).add(bounds.min)
    const grip = anchor(mount.grip)
    this.rifle = new THREE.Group()
    // the gun in the hands, which `shift` moves and turns about its grip while the hands keep their places
    this.held = new THREE.Group()
    prop.position.sub(grip)
    this.held.add(prop)
    this.muzzle = new THREE.Object3D()
    const tip = anchor(mount.tip)
    this.muzzle.position.copy(tip).sub(grip)
    if (mount.boreFrom) {
      const bore = tip.sub(anchor(mount.boreFrom)).normalize()
      this.muzzle.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), bore)
    }
    this.held.add(this.muzzle)
    this.rifle.add(this.held)
    this.figure = figure
    this.right = figure.getObjectByName('mixamorigRightHand')
    this.left = figure.getObjectByName('mixamorigLeftHand')
    figure.updateMatrixWorld(true)
    this.rightAnchor = palmOf(figure, this.right, 'Right')
    this.leftAnchor = palmOf(figure, this.left, 'Left')
    // deeper in the hand, as its fingers close round a gun it holds alone
    this.leftFist = palmOf(figure, this.left, 'Left', 'Middle1')
    this.right.add(this.rifle)
    this.propScale = mount.length / size.z
    this.fore = anchor(mount.fore).sub(grip)
    // how far behind its grip its butt ends
    this.butt = grip.z - bounds.min.z
    // the other hand slides along the barrel, which every model of weaponModels points along +z
    this.rail = new THREE.Vector3(0, 0, 1)
    this.rightPosition = new THREE.Vector3()
    this.leftPosition = new THREE.Vector3()
    this.support = new THREE.Vector3()
    this.frame = new THREE.Matrix4()
    this.orientation = new THREE.Quaternion()
    this.parentRotation = new THREE.Quaternion()
    this.restScale = this.propScale / this.right.getWorldScale(new THREE.Vector3()).x
    this.rifle.scale.setScalar(this.restScale)
    this.leftAlone = false
    this.upright = false
    this.shift(mount.shift)
    this.fitHands()
  }

  /**
   * Moves the gun in the hands `along` its barrel, `up` and to its left (`aside`), by so many metres, and turns it
   * about its grip by so many radians as a plane turns: `yaw`, its muzzle to its left, `pitch`, its muzzle up, and
   * `roll`, about its barrel, in that order, from where its points put it; the hands keep their places.
   */
  shift({ along = 0, up = 0, aside = 0, yaw = 0, pitch = 0, roll = 0 } = {}) {
    this.held.position.set(aside, up, along).divideScalar(this.propScale)
    this.held.rotation.set(-pitch, yaw, roll, 'YXZ')
  }

  /** The left hand holds the gun alone, as it held it when the right let go, or both hands take it again. */
  holdLeft(alone) {
    if (alone === this.leftAlone) return
    this.leftAlone = alone
    if (alone) return this.left.attach(this.rifle)
    this.right.add(this.rifle)
    this.rifle.scale.setScalar(this.restScale)
    this.fitHands()
  }

  /**
   * The left hand holds the gun alone, upright at its side with its butt on the ground, muzzle up and its belly
   * forward, as while the right salutes, or both hands take it again.
   */
  holdUpright(upright) {
    if (upright === this.upright) return
    this.upright = upright
    ;(upright ? this.left : this.right).add(this.rifle)
    this.rifle.scale.setScalar(this.restScale)
    this.fitHands()
  }

  fitHands() {
    if (this.leftAlone) return
    if (this.upright) return this.standUpright()
    this.right.localToWorld(this.rightPosition.copy(this.rightAnchor))
    this.left.localToWorld(this.leftPosition.copy(this.leftAnchor))
    const span = this.leftPosition.distanceTo(this.rightPosition) / this.propScale
    const along = this.fore.dot(this.rail)
    const perpendicularSq = this.fore.lengthSq() - along * along
    const slide = Math.sqrt(Math.max(0, span * span - perpendicularSq)) - along
    this.support.copy(this.fore).addScaledVector(this.rail, slide)
    this.orientation.setFromRotationMatrix(this.frame.lookAt(this.support, origin, up)).invert()
    this.rifle.position.copy(this.rightAnchor)
    this.rifle.quaternion.setFromRotationMatrix(this.frame.lookAt(this.leftPosition, this.rightPosition, up))
      .multiply(this.orientation).premultiply(this.right.getWorldQuaternion(this.parentRotation).invert())
  }

  standUpright() {
    // its barrel, +z, up, and its sights, +y, to the figure's back
    this.figure.getWorldDirection(forward).projectOnPlane(up).normalize()
    back.copy(forward).negate()
    side.crossVectors(back, up)
    // its bore up, where it is angled away from the gun's +z (`boreFrom`)
    unBore.copy(this.held.quaternion).multiply(this.muzzle.quaternion).invert()
    stand.setFromRotationMatrix(basis.makeBasis(side, back, up)).multiply(unBore)
    this.rifle.quaternion.copy(stand).premultiply(this.left.getWorldQuaternion(this.parentRotation).invert())
    // the hand round its fore-end where the hand is, its butt on the figure's ground
    foreEnd.set(this.fore.x, this.fore.y, 0).multiplyScalar(this.propScale).applyQuaternion(stand)
    this.left.localToWorld(place.copy(this.leftFist)).sub(foreEnd)
    place.y = this.figure.getWorldPosition(ground).y + this.butt * this.propScale
    this.rifle.position.copy(this.left.worldToLocal(place))
  }
}
