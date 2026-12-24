import * as THREE from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { makeCharacterBody } from '/core3d/actor/characters/makeCharacter.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'
import { loadedModel } from '/core3d/assets/models.js'
import { crouchAttackOf, infantryBody, regular, riflemanModel } from '/core3d/actor/derived/ww2/partisanLooks.js'
import Rifleman from '/core3d/actor/artillery/Rifleman.js'
import { poseSurrender, surrenderArms, surrenderWeight } from '/core3d/actor/characters/surrenderPose.js'
import optimizeGeometry from '/core3d/assets/optimizeGeometry.js'
import { clipFor, playOnce, restOnGround } from './fall.js'
import { dressForGame } from './accessories.js'

const up = new THREE.Vector3(0, 1, 0)
/** Each limb's bones, from and to, and its thickness in metres. */
const limbBones = [['Arm', 'ForeArm', .13], ['ForeArm', 'Hand', .12], ['UpLeg', 'Leg', .18], ['Leg', 'Foot', .15],
  ['Foot', 'ToeBase', .12]]
const closest = new THREE.Vector3()
const ray = new THREE.Raycaster()

/**
 * A rifleman of the partisans or their enemies who fights from his post in a fort, as in the Battle for Jablanica: in
 * `look`'s dress and with its `weapon`, he fires at `posts`, the targets of his rifle, in single shots or bursts; hit,
 * he falls and lies on the ground; told to surrender, he drops his rifle and walks with his hands up. Once placed,
 * `measureLimbs()` gives him `limbs`, his head, trunk, arms and legs as boxes in his pose, which go where he goes.
 */
export class InfantryFighter {
  constructor(body, source, { weapon, outfit, hatColor, equip, dress, stature = 1 }, posts, textures) {
    this.body = body
    this.mesh = new THREE.Group()
    this.figure = clone(source)
    dressFighter(this.figure, outfit, textures, hatColor)
    dressForGame(this.figure, dress, textures)
    this.figure.scale.multiplyScalar(stature)
    this.mesh.add(this.figure)
    dressForGame(this.figure, equip)
    optimizeGeometry(this.figure)
    const clips = loadedModel(riflemanModel).userData.animations
    const clip = clipFor(this.figure, clips.find(item => item.name === crouchAttackOf(weapon)))
    this.gun = new Rifleman(this.figure, clip, weapon.model)
    const death = clips.find(item => item.name === 'Crouch Death')
      ?? loadedModel(regular).userData.animations.find(item => item.name === regular.animDict.dead)
    this.deathClip = clipFor(this.figure, death)
    const walk = loadedModel(regular).userData.animations.find(item => item.name === 'Rifle Walk')
    this.walkClip = clipFor(this.figure, walk)
    this.rounds = weapon.rounds
    this.posts = posts
    this.chest = this.figure.getObjectByName('mixamorigSpine2')
    this.arms = surrenderArms(this.figure)
  }

  get alive() {
    return this.body.alive
  }

  place(position, groundHeight, index = 0) {
    this.mesh.position.copy(position)
    this.gun.shots = index
    this.gun.wait = .5 + (index * 7 % 10) * .27
    this.gun.update(0, this.mesh, this.posts)
    const soles = ['Left', 'Right'].map(side => {
      const toe = this.figure.getObjectByName('mixamorig' + side + 'ToeBase').getWorldPosition(new THREE.Vector3())
      return groundHeight(toe.x, toe.z) - toe.y + .035
    })
    this.mesh.position.y += Math.max(...soles)
    this.followMesh()
    this.groundHeight = groundHeight
  }

  followMesh() {
    const { body, mesh } = this
    body.x = mesh.position.x
    body.y = mesh.position.y + body.size.height / 2
    body.z = mesh.position.z
    body.yaw = mesh.rotation.y + Math.PI / 2
  }

  /** His head, trunk, arms, legs and hands in his pose now, each a `line` with its `width` and `depth` in metres. */
  measureLimbs() {
    const bone = name => this.figure.getObjectByName('mixamorig' + name).getWorldPosition(new THREE.Vector3())
    const head = bone('Head')
    const boxes = [[head, head.clone().addScaledVector(up, .26), .25, .24], [bone('Hips'), bone('Neck'), .37, .24]]
    for (const side of ['Left', 'Right']) {
      for (const [from, to, size] of limbBones) boxes.push([bone(side + from), bone(side + to), size, size])
      const finger = this.figure.getObjectByName('mixamorig' + side + 'HandMiddle1')
      if (finger) boxes.push([bone(side + 'Hand'), finger.getWorldPosition(new THREE.Vector3()), .1, .08])
    }
    this.limbs = boxes.map(([from, to, width, depth]) => ({ line: new THREE.Line3(from, to), width, depth }))
  }

  /** Whether a blast at `point` reaches one of his limbs within `radius` metres, unless one of `walls` is between. */
  reachedBy(point, radius, walls) {
    return this.limbs.some(({ line, width, depth }) => {
      const thickness = Math.min(width, depth) / 2
      line.closestPointToPoint(point, true, closest)
      const distance = closest.distanceTo(point)
      if (distance > radius + thickness) return false
      if (distance <= thickness) return true
      ray.ray.origin.copy(closest)
      ray.ray.direction.subVectors(point, closest).normalize()
      ray.far = distance - .01
      return !ray.intersectObjects(walls, false).length
    })
  }

  /** Moves him by `step` in the world, his limbs with him; `facing`, he turns the way he goes. */
  move(step, { facing = false } = {}) {
    this.mesh.position.add(step)
    if (facing) this.mesh.rotation.y = Math.atan2(-step.x, -step.z)
    this.followMesh()
    for (const { line } of this.limbs ?? []) {
      line.start.add(step)
      line.end.add(step)
    }
  }

  fall() {
    if (!this.alive) return
    this.body.setState('dead')
    this.gun.mixer.stopAllAction()
    this.falling = playOnce(this.gun.mixer, this.deathClip)
  }

  surrender() {
    this.gun.mixer.stopAllAction()
    this.gun.grip.rifle.removeFromParent()
    this.surrenderWalk = this.gun.mixer.clipAction(this.walkClip).reset().play()
    this.surrenderTime = 0
  }

  updateSurrender(dt, moving) {
    this.surrenderWalk.paused = !moving
    this.gun.mixer.update(dt)
    this.surrenderTime += dt
    poseSurrender(this.figure, this.mesh, this.arms, surrenderWeight(this.surrenderTime))
  }

  update(dt) {
    if (this.alive) return this.gun.update(dt, this.mesh, this.posts)
    if (!this.falling) return
    this.gun.mixer.update(dt)
    if (this.falling.paused) {
      restOnGround(this.mesh, this.figure, this.groundHeight(this.mesh.position.x, this.mesh.position.z))
      this.falling = null
    }
  }
}

/** What every fighter needs loaded besides his look's models: the model whose clips he fires and falls by. */
export const models = [riflemanModel]

/** A fighter of `look`, its models loaded, firing at `posts`; `textures` keeps the dress textures the game frees. */
export default function makeInfantryFighter(look, posts, textures) {
  const mesh = loadedModel(look.model)
  const body = makeCharacterBody(mesh, infantryBody.animDict, infantryBody.body)
  return new InfantryFighter(body, mesh, look, posts, textures)
}
