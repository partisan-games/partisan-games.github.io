import * as THREE from 'three'
import { getMesh } from '/core3d/helpers.js'
import { loadedModel } from '/core3d/assets/models.js'
import TwoHandedGrip from '/core3d/actor/characters/TwoHandedGrip.js'

const walkingStates = ['wander', 'follow', 'patrol']
const runningStates = ['pursue', 'flee']

/** The muzzle of a one-handed `gun`, a point of its `model` at its `tip` turned so its +z runs along its `barrel`. */
export function muzzleOf(model, { tip, barrel }) {
  model.updateMatrixWorld(true)
  const bounds = new THREE.Box3().setFromObject(model), size = bounds.getSize(new THREE.Vector3())
  const muzzle = new THREE.Object3D()
  muzzle.position.copy(model.worldToLocal(new THREE.Vector3().fromArray(tip).multiply(size).add(bounds.min)))
  muzzle.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3().fromArray(barrel))
  model.add(muzzle)
  return muzzle
}

/**
 * The clips of a Mixamo `mesh` and the gun in its hands: `twoHandedWeapon` or `rightHandWeapon`, models of
 * `weaponModels`. `hold` changes the gun in both hands while it plays.
 */
export default class Animator {
  constructor({ mesh, animations, animDict, twoHandedWeapon, rightHandWeapon, isAi }) {
    this.mesh = mesh
    this.actions = {}
    this.grips = new Map()
    this.grip = null

    this.setupMixer(animations, animDict)
    if (isAi) this.setupAIActions()

    if (twoHandedWeapon) this.hold(twoHandedWeapon)
    if (rightHandWeapon) {
      this.rightHandWeapon = loadedModel(rightHandWeapon).clone()
      if (rightHandWeapon.tip) this.pistolMuzzle = muzzleOf(this.rightHandWeapon, rightHandWeapon)
      this.mesh.getObjectByName('mixamorigRightHand').add(this.rightHandWeapon)
    }
  }

  /** The gun in both hands, the model it was given; none is null. */
  get weapon() {
    return this.grip?.weapon ?? null
  }

  get twoHandedWeapon() {
    return this.grip?.rifle ?? null
  }

  /** Where its gun's shots leave, which moves with the gun, its +z along the barrel. */
  get muzzle() {
    return this.grip?.muzzle ?? this.pistolMuzzle ?? null
  }

  /**
   * Takes `weapon` in both hands instead of the gun it holds, or with null puts it away; a gun taken again is the same,
   * at its size in the hands wherever it was put down.
   */
  hold(weapon) {
    this.grip?.holdLeft(false)
    this.grip?.holdUpright(false)
    this.grip?.rifle.removeFromParent()
    if (weapon && !this.grips.has(weapon)) this.grips.set(weapon, new TwoHandedGrip(this.mesh, weapon))
    this.grip = weapon ? this.grips.get(weapon) : null
    if (!this.grip) return
    this.grip.right.add(this.grip.rifle)
    // one put down somewhere took that place's scale with it
    this.grip.rifle.scale.setScalar(this.grip.restScale)
    this.grip.fitHands()
  }

  get run() {
    return this.actions.run
  }

  get walk() {
    return this.actions.walk
  }

  getAction(stateName) {
    return this.actions[stateName]
  }

  setupMixer(animations, animDict) {
    this.mixer = new THREE.AnimationMixer(getMesh(this.mesh))
    for (const state in animDict) {
      // of several clips, as falls, this one plays one chosen for it alone
      const names = [animDict[state]].flat()
      const name = names[Math.floor(Math.random() * names.length)]
      const clip = animations.find(anim => anim.name === name)
      this.addAction(state, clip)
    }
    if (!animDict.run && animDict.walk)
      this.setDefaultRun()
  }

  setupAIActions() {
    const { actions } = this
    walkingStates.forEach(name => {
      if (!actions[name]) actions[name] = actions.walk
    })
    runningStates.forEach(name => {
      if (!actions[name]) actions[name] = actions.run
    })
  }

  addAction(state, clip) {
    this.actions[state] = this.mixer.clipAction(clip)
  }

  setDefaultRun() {
    const clip = this.actions.walk._clip
    this.actions.run = this.mixer.clipAction(clip.clone()).setEffectiveTimeScale(1.5)
  }

  playAction(oldAction, name, onFinish) {
    const action = this.getAction(name)
    this.addEventListener('finished', onFinish)
    action.reset()
    action.setLoop(THREE.LoopOnce, 1)
    action.clampWhenFinished = true
    if (oldAction) action.crossFadeFrom(oldAction, .25)

    action.play()
  }

  playActionOnce(oldAction, name, shouldReverse = false) {
    const action = this.getAction(name)
    if (!action) return

    action.reset()
    action.setLoop(THREE.LoopOnce, 1)
    action.clampWhenFinished = true
    this.transitFrom(oldAction, name, .5)

    if (shouldReverse) this.reverseClip(name)
  }

  playLoopAction(oldAction, name, onLoopEnd) {
    const action = this.getAction(name)
    if (!action) return

    action.reset()
    this.transitFrom(oldAction, name, .25)
    this.addEventListener('loop', onLoopEnd)
  }

  findActiveAction(prevAction, nextAction) {
    if (prevAction) return prevAction

    const othersActive = this.mixer?._actions.filter(action => action.isRunning() && action !== nextAction)
    const first = othersActive.shift()

    if (!first) this.mixer.stopAllAction()
    else othersActive.forEach(action => action.stop())

    return first
  }

  // https://gist.github.com/rtpHarry/2d41811d04825935039dfc075116d0ad
  reverseClip(name, timescale = -1) {
    const action = this.getAction(name)
    if (!action) return

    if (action.time === 0)
      action.time = action.getClip().duration
    action.paused = false
    action.setEffectiveTimeScale(timescale)
  }

  transitFrom(oldName, name, duration = .25) {
    const action = this.getAction(name)
    const oldAction = this.findActiveAction(oldName, action)
    if (action === oldAction) return

    if (action && oldAction) action.crossFadeFrom(oldAction, duration)
    action?.play()
  }

  resetSpeed(name, scale = 1) {
    const action = this.getAction(name)

    action?.setEffectiveTimeScale(scale)
  }

  addEventListener(name, callback) {
    this.mixer.addEventListener(name, callback)
  }

  removeEventListener(name, callback) {
    this.mixer.removeEventListener(name, callback)
  }

  update(delta) {
    this.mixer?.update(delta)
    this.grip?.fitHands()
  }
}
