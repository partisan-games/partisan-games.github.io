import { Group, LoopOnce, LoopRepeat, Vector3 } from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import Animator from '/core3d/actor/Animator.js'
import LimbPace from '/core3d/actor/characters/LimbPace.js'
import { loadedModel } from '/core3d/assets/models.js'
import optimizeGeometry from '/core3d/assets/optimizeGeometry.js'
import { sceneOf } from '/core3d/helpers.js'
import BarrelFlash, { barrelFlashes } from '/core3d/actor/BarrelFlash.js'
import Sound from '/core/io/audio/SoundSource.js'
import { audioPoint } from '/core/io/audio/audio3d.js'
import { meshModel as germanModel } from '/core3d/actor/derived/ww2/GermanSoldier.js'
import { figureOf } from '/core3d/actor/looks/lookBook.js'
import { description as chetnik } from '/core3d/actor/derived/ww2/Chetnik.js'
import { description as germanGunner } from '/core3d/actor/derived/ww2/GermanMachineGunnerMG34.js'
import { description as chetnikGunner } from '/core3d/actor/derived/ww2/ChetnikSubara.js'
import { mg34, rifle as rifleModel } from '/core3d/actor/weaponModels.js'
import TracerRounds from '/core3d/actor/TracerRounds.js'
import { gunSounds } from '/core/actor/gunSounds.js'
import { falls } from '/core3d/actor/characters/falls.js'

/** The clips of a rifleman fighting from cover, the same for each who does, as Drvar's view of him plays them. */
const animDict = { run: 'Rifle Run', crouch: 'Crouching Idle', aim: 'Rifle Aiming Idle', attack: 'Firing Rifle',
  // aiming and firing crouched, over a cover low enough
  crouchAim: 'Crouch Rifle Aim', crouchAttack: 'Fire Rifle Crouch',
  // a short flinch, his rifle kept aimed, as he fights on
  hit: 'Rifle Hit Flinch', dead: falls.standing, crouchDead: falls.crouched }
/** The clips of a machine gunner in his nest: he rises to fire from the hip over his cover. */
const gunnerClips = { ...animDict, crouch: 'Crouching Idle', aim: 'Machine Gun Idle', attack: 'Machine Gun Burst',
  hit: 'Hit Reaction' }
const fromCover = ({ file, angle, prefix, size = 1.8 }, clips = animDict) => ({ file, angle, prefix, size, animDict: clips })
/** A machine gunner's every `tracers`th round glows, and his burst sounds his gun's. */
const nest = { weapon: mg34, sound: mg34.attackSound, tracers: 4 }

/**
 * The soldiers who fight from cover, each his `model` with only the clips of that fight, his `weapon` and how he is
 * dressed: the riflemen, German of `GermanSoldier` and Chetnik, and the machine gunners of their nests, the German
 * with the MG 34 and the Chetnik in his šubara.
 */
export const coverSoldiers = {
  german: { model: fromCover(germanModel), weapon: rifleModel, dress: figureOf('germanRifleman').dress },
  chetnik: { model: fromCover(chetnik.model), weapon: chetnik.twoHandedWeapon },
  germanNest: { ...nest, model: fromCover(germanGunner.model, gunnerClips), dress: figureOf('ssGunner').dress },
  chetnikNest: { ...nest, model: fromCover(chetnikGunner.model, gunnerClips), dress: figureOf('chetnikGunner').dress },
}

/** What to load for a soldier of `coverSoldiers`. */
export const modelsOf = soldier => [soldier.model, soldier.weapon]
/** What to load for the German, whom a view shows unless told otherwise. */
export const models = modelsOf(coverSoldiers.german)

/** Seconds one clip blends into the next, and that a hit makes him flinch. */
const fade = .25
/** The clips he holds as long as he waits or runs, which each soldier goes through from his own point of them. */
const unhurried = ['crouch', 'aim', 'crouchAim', 'run']
/** The clips of one down on his knees, who falls from them. */
const kneeling = ['crouch', 'crouchAim', 'crouchAttack', 'crouchDead']
const flinch = .45
/** How fast a tracer flies, in metres a second, and how far either way of his target it goes, as most rounds miss. */
const tracer = { speed: 400, spread: 2.5 }
/**
 * Many of them fill a scene, so one farther than `distance` metres from the viewer, where the difference does not
 * show, casts no shadow and moves his bones only every `frames` frames.
 */
export const far = { distance: 50, frames: 3 }

/**
 * A `CoverSoldier` as a 3D rifleman of `coverSoldiers`, the German unless told otherwise, fighting from cover, who faces where he runs, then his target, and otherwise the `front`
 * `{ x, z }` he holds. In the open he stands aiming; behind cover he crouches until he rises to aim and fire, or, behind
 * one low enough to fire over crouched (`firesCrouched`), aims and fires from his knees and never rises (owner); he
 * flinches at a hit that does not fell him, falls where he is shot, and lies still. His burst sounds from where he is, and each of its shots flashes at his
 * muzzle with the fire out of the barrel that every 3D gun in hands shows (`BarrelFlash`), its sound carrying as far as its audio `profile`
 * lets it. A `viewer` `{ x, z }` lets a far one cost less.
 */
export default class CoverSoldierModel {
  constructor(body, { front = { x: 0, z: 0 }, viewer = null, profile = 'rifle', soldier = coverSoldiers.german, firesCrouched = false }) {
    Object.assign(this, { body, front, viewer, firesCrouched })
    // so that a line of the same soldier never crouches or aims as one (owner)
    this.phase = Math.random()
    const mesh = loadedModel(soldier.model)
    this.model = clone(mesh)
    soldier.dress?.(this.model)
    // an imported figure splits a material into hundreds of runs, each a draw of its own
    optimizeGeometry(this.model)
    this.anim = new Animator({ mesh: this.model, animations: mesh.userData.animations, animDict: soldier.model.animDict,
      twoHandedWeapon: soldier.weapon })
    this.tracers = soldier.tracers
    if (this.tracers) this.rounds = new TracerRounds({ speed: tracer.speed })
    // the flash burns in the world, beside his group, not scaled with the model's bones
    this.flash = new BarrelFlash(barrelFlashes.smallArm)
    this.mesh = new Group().add(this.model)
    this.shots = body.shotsFired
    this.hits = body.hitsTaken
    this.flinching = 0
    this.burstSound = new Sound(soldier.sound ?? gunSounds.burst.shot, { loop: true, profile, spatial: audioPoint(this) })
    this.sounds = [this.burstSound]
    this.clip = null
    this.yaw = 0
    this.distant = false
    this.limbPace = new LimbPace(this.mesh)
    this.update(0)
  }

  /** The clip of what the body does now. */
  get chosenClip() {
    const { state, inCover } = this.body
    // one killed crouched in his cover falls from his knees
    if (state === 'dead') return kneeling.includes(this.clip) ? 'crouchDead' : 'dead'
    if (state === 'throw') return 'throw'
    const crouched = this.firesCrouched && inCover
    // the flinch is a standing one, and one who fires crouched stays down
    if (this.flinching > 0 && !crouched) return 'hit'
    if (state === 'move') return 'run'
    if (state === 'attack') return crouched ? 'crouchAttack' : 'attack'
    if (state === 'aim') return crouched ? 'crouchAim' : 'aim'
    return inCover ? 'crouch' : 'aim'
  }

  /** The point he faces: where he runs, whom he fires at, or else his front. */
  get facing() {
    const { body } = this
    if (body.state === 'move' && body.goal) return body.waypoint
    if (body.standing && body.target) return body.target
    return this.front
  }

  play(name) {
    if (name === this.clip) return
    const { actions } = this.anim
    const previous = actions[this.clip], action = actions[name]
    this.clip = name
    action.reset()
    action.setLoop(name === 'dead' || name === 'crouchDead' || name === 'throw' ? LoopOnce : LoopRepeat, Infinity)
    this.anim.grip?.holdLeft(name === 'throw')
    action.clampWhenFinished = true
    if (unhurried.includes(name)) action.time = this.phase * action.getClip().duration
    if (previous) action.crossFadeFrom(previous, fade)
    action.play()
  }

  update(dt) {
    const { body, mesh } = this
    if (body.alive) {
      const { x, z } = this.facing
      if (x !== body.x || z !== body.z) this.yaw = Math.atan2(body.z - z, x - body.x)
    }
    mesh.position.set(body.x, body.y - body.size.height / 2, body.z)
    // the model faces -z, the body +x at yaw 0
    mesh.rotation.set(0, this.yaw - Math.PI / 2, 0)
    this.burstSound.setPlaying(body.state === 'attack')
    this.flinching = body.hitsTaken > this.hits ? flinch : Math.max(0, this.flinching - dt)
    this.hits = body.hitsTaken
    this.play(this.chosenClip)
    this.animate(dt)
    this.showFlash(dt)
  }

  /** Each shot of his burst lights the fire out of his barrel, which follows the barrel while it burns. */
  showFlash(dt) {
    const { body, flash } = this
    const fired = body.shotsFired > this.shots
    if (this.rounds) this.showTracers(dt, fired)
    this.shots = body.shotsFired
    if (!flash.mesh.parent) sceneOf(this.mesh)?.add(flash.mesh)
    if (!fired && !flash.mesh.visible) return
    this.mesh.updateMatrixWorld(true)
    const at = this.anim.muzzle.getWorldPosition(new Vector3()), way = this.anim.muzzle.getWorldDirection(new Vector3())
    if (fired) flash.fire(at, way)
    flash.update(dt, { at, way, hidden: !body.alive })
  }

  /**
   * His every `tracers`th round flies glowing from his muzzle past his target, near or wide of it as his rounds go;
   * the rounds fly in the world, in its scene.
   */
  showTracers(dt, fired) {
    const { body, rounds } = this
    if (!rounds.mesh.parent) sceneOf(this.mesh)?.add(rounds.mesh)
    const { target } = body
    if (fired && target && 'x' in target && Math.floor(body.shotsFired / this.tracers) > Math.floor(this.shots / this.tracers)) {
      this.mesh.updateMatrixWorld(true)
      const off = () => (Math.random() - .5) * 2 * tracer.spread
      rounds.fire(this.anim.muzzle.getWorldPosition(new Vector3()),
        { x: target.x + off(), y: target.y + off() / 2, z: target.z + off() })
    }
    rounds.update(dt)
  }

  end() {
    this.rounds?.end()
    this.rounds?.mesh.removeFromParent()
    const { mesh } = this.flash
    mesh.geometry.dispose()
    mesh.material.map?.dispose()
    mesh.material.dispose()
    mesh.removeFromParent()
  }

  get lying() {
    return ['dead', 'crouchDead'].includes(this.clip) && !this.anim.actions[this.clip].isRunning()
  }

  animate(dt) {
    const { body, viewer } = this
    const distant = Boolean(viewer) && Math.hypot(body.x - viewer.x, body.z - viewer.z) > far.distance
    if (distant !== this.distant) {
      this.distant = distant
      this.mesh.traverse(part => {
        if (part.isMesh) part.castShadow = !distant
      })
    }
    if (this.lying) return
    const limbs = this.limbPace.due(dt, distant ? far.frames : 1)
    if (limbs !== null) this.anim.update(limbs)
  }
}
