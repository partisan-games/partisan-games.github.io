import { AnimationMixer, DirectionalLight, Group, HemisphereLight, PerspectiveCamera, Quaternion, Vector3 } from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import TwoHandedGrip from '/core3d/actor/characters/TwoHandedGrip.js'
import OverlayView from '/core3d/OverlayView.js'

const forward = new Vector3(0, 0, -1)
const aimPoint = new Vector3(0, 0, -12)
const towardView = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.PI)
const armJoint = /(?:Left|Right)(?:Shoulder|Arm|ForeArm|Hand)/
const positionOf = object => object.getWorldPosition(new Vector3())

/** Rotate a joint in world coordinates so its next joint points toward the target. */
function pointJoint(bone, next, target, weight = 1) {
  const at = positionOf(bone)
  const from = positionOf(next).sub(at).normalize()
  const to = target.clone().sub(at).normalize()
  const turn = new Quaternion().setFromUnitVectors(from, to)
  const orientation = bone.getWorldQuaternion(new Quaternion())
  const parent = bone.parent.getWorldQuaternion(new Quaternion()).invert()
  bone.quaternion.copy(parent.multiply(new Quaternion().slerp(turn, weight)).multiply(orientation))
}

/** Bring the supporting palm back to the fore-end of a short gun while preserving both arm lengths. */
function shortenHold(grip) {
  const hand = grip.left
  const forearm = hand.parent
  const upperArm = forearm.parent
  const shoulder = positionOf(upperArm)
  const elbow = positionOf(forearm)
  const wrist = positionOf(hand)
  const handRotation = hand.getWorldQuaternion(new Quaternion())
  const palm = hand.localToWorld(grip.leftAnchor.clone())
  const target = grip.held.localToWorld(grip.fore.clone()).sub(palm.sub(wrist))
  const reach = target.clone().sub(shoulder)
  const upper = shoulder.distanceTo(elbow)
  const lower = elbow.distanceTo(wrist)
  const distance = Math.min(reach.length(), upper + lower - .001)
  const axis = reach.normalize()
  const along = (upper * upper - lower * lower + distance * distance) / (2 * distance)
  const bend = elbow.sub(shoulder).normalize()
  const down = new Vector3(0, -1, 0).transformDirection(grip.held.matrixWorld)
  bend.lerp(down, .75).projectOnPlane(axis).normalize()
  const adjustedElbow = shoulder.clone().addScaledVector(axis, along)
    .addScaledVector(bend, Math.sqrt(Math.max(0, upper * upper - along * along)))
  pointJoint(upperArm, forearm, adjustedElbow)
  pointJoint(forearm, hand, target)
  hand.quaternion.copy(forearm.getWorldQuaternion(new Quaternion()).invert().multiply(handRotation))
  grip.fitHands()
}

/** Close the support fingers around the gun using the existing hand bones and mesh. */
function closeSupportHand(grip) {
  const hold = grip.support.clone().add(new Vector3(0, .025 / grip.propScale, 0))
  const target = grip.held.localToWorld(hold)
  const { figure } = grip
  for (const finger of ['Index', 'Middle', 'Ring', 'Pinky']) {
    const first = figure.getObjectByName('mixamorigLeftHand' + finger + '1')
    const second = first?.children[0]
    const third = second?.children[0]
    if (second) pointJoint(first, second, target, .42)
    if (third) pointJoint(second, third, target, .65)
  }
}

/** Keep only the original skinned forearms and hands that can appear in the first-person overlay. */
function showArms(part) {
  if (!part.isSkinnedMesh) {
    if (part.isMesh) part.visible = false
    return
  }
  const source = part.geometry
  const { position, skinIndex, skinWeight } = source.attributes
  const armBones = part.skeleton.bones.map(({ name }) => /(?:Left|Right)(?:ForeArm|Hand)/.test(name))
  const onArm = vertex => {
    let weight = 0
    for (let i = 0; i < 4; i++)
      if (armBones[skinIndex.getComponent(vertex, i)]) weight += skinWeight.getComponent(vertex, i)
    return weight >= .5
  }
  const geometry = source.clone()
  const index = []
  const groups = source.groups.length ? source.groups : [{ start: 0, count: source.index?.count ?? position.count, materialIndex: 0 }]
  geometry.clearGroups()
  for (const { start, count, materialIndex } of groups) {
    const first = index.length
    for (let i = start; i < start + count; i += 3) {
      const a = source.index?.getX(i) ?? i
      const b = source.index?.getX(i + 1) ?? i + 1
      const c = source.index?.getX(i + 2) ?? i + 2
      if (onArm(a) && onArm(b) && onArm(c)) index.push(a, b, c)
    }
    if (index.length > first) geometry.addGroup(first, index.length - first, materialIndex)
  }
  geometry.setIndex(index)
  part.geometry = geometry
  part.frustumCulled = false
}

/** The weapon in the player's hands, drawn over the world, so a nearby wall cannot clip its barrel. */
export default class WeaponView {
  constructor(player, firearm, weapon, { figure, clip, dress }) {
    this.player = player
    this.firearm = firearm
    this.shots = player.shotsFired
    this.kick = 0
    this.elapsed = 0
    this.sway = 0
    this.direction = new Vector3()
    this.overlay = new OverlayView(new PerspectiveCamera(49, 1, .05, 8))
    const light = new DirectionalLight(0xffe8c8, 2.5)
    light.position.set(-1, 2, 1)
    this.pose = new Group()
    this.frame = new Group()
    this.figure = clone(figure)
    dress?.(this.figure)
    this.figure.traverse(showArms)
    this.frame.add(this.figure)
    const mixer = new AnimationMixer(this.figure)
    mixer.clipAction(clip).play()
    mixer.setTime(.25)
    this.aimPose = new Map()
    this.figure.traverse(bone => {
      if (bone.isBone && armJoint.test(bone.name)) this.aimPose.set(bone, bone.quaternion.clone())
    })
    this.models = new Map()
    this.overlay.scene.add(this.pose, new HemisphereLight(0xfff5e3, 0xa69a8a, 2), light)
    this.equip(weapon)
    this.update(0)
  }

  equip({ model, shortHold }) {
    // Align the rig and the gun together in the muzzle's frame so the hands keep their grip during recoil.
    const { frame, figure } = this
    frame.removeFromParent()
    frame.position.set(0, 0, 0)
    frame.quaternion.identity()
    for (const [bone, rotation] of this.aimPose) bone.quaternion.copy(rotation)
    frame.updateMatrixWorld(true)
    if (!this.models.has(model)) this.models.set(model, new TwoHandedGrip(figure, model))
    for (const [description, grip] of this.models) grip.rifle.visible = description === model
    const grip = this.models.get(model)
    grip.shift()
    grip.fitHands()
    if (shortHold) shortenHold(grip)
    closeSupportHand(grip)
    const muzzle = grip.muzzle.getWorldPosition(new Vector3())
    const muzzleRotation = grip.muzzle.getWorldQuaternion(new Quaternion())
    frame.quaternion.copy(towardView).multiply(muzzleRotation.invert())
    frame.position.copy(muzzle).applyQuaternion(frame.quaternion).negate()
    this.pose.add(frame)
  }

  update(dt) {
    const { player } = this
    const firearm = this.firearm()
    const fired = player.shotsFired > this.shots
    this.kick = fired ? 1 : Math.max(0, this.kick - 11 * dt)
    this.shots = player.shotsFired
    this.elapsed += dt
    const stride = Math.min(1, Math.hypot(player.vx, player.vz) / 3)
    this.sway = Math.sin(this.elapsed * (stride > .1 ? 10 : 2)) * (.002 + stride * .009)
    this.reload = firearm.reloading ? Math.sin(Math.PI * firearm.readiness) : 0
    this.place()
  }

  place() {
    const { pose, direction } = this
    const across = .15 * Math.min(1, this.overlay.camera.aspect / .9)
    pose.position.set(across + this.sway, -.187 + this.sway - this.reload * .12, -.99)
    direction.subVectors(aimPoint, pose.position).normalize()
    pose.quaternion.setFromUnitVectors(forward, direction)
    // Recoil travels backwards along the same line, keeping the bore pointed at the reticle.
    pose.position.addScaledVector(direction, -this.kick * .051)
  }

  render(renderer, aspect) {
    if (this.overlay.fit(aspect)) this.place()
    this.overlay.render(renderer)
  }
}
