import { smoothstep } from '/core/utils/math.js'
import { AnimationClip, Box3, LoopOnce, LoopRepeat, Matrix4, Vector3 } from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import Animator from '/core3d/actor/Animator.js'
import Sound from '/core/io/audio/SoundSource.js'
import { audioPoint } from '/core/io/audio/audio3d.js'
import { getSize, sceneOf } from '/core3d/helpers.js'
import optionalEffect, { failOptionalEffect } from '/core/io/optionalEffect.js'
import wreckFire from './wreckFire.js'
import LimbPace from './LimbPace.js'
import lowestPoint from './lowestPoint.js'
import BarrelFlash, { barrelFlashes } from '/core3d/actor/BarrelFlash.js'
import { firstKickOf, isBurst } from './burstClip.js'

/** The clips played once and held at their end; every other clip loops. */
const once = ['attack', 'crouchAttack', 'attack2', 'special', 'salute', 'throw', 'jump', 'hit', 'dead', 'crouchDead']
const swings = ['attack', 'crouchAttack', 'attack2', 'special', 'salute', 'throw']
/** Seconds a clip takes to blend into the next. */
const fade = .25
const toParent = new Matrix4(), was = new Vector3()
/** The clips of going on foot, from one of which into another the stride goes on, only faster or slower. */
const gaits = ['walk', 'run', 'aimWalk', 'aimRun']
/** How much faster or slower than recorded each character stands at ease, so that a crowd does not breathe as one. */
const idlePaceSpread = .1
/** A blow reaching farther than this, in metres, is a shot, and sparks where it ends. */
const shotReach = 9
/** How many recorded steps each ground has, `footstep-<ground>-01.mp3` onwards. */
const stepsRecorded = 12

/** The seconds of each one-off clip in `animDict`, which a character's body takes as the lengths of its actions. */
export function clipLengths(animations, animDict) {
  const lengths = {}
  for (const name of [...swings, 'jump', 'hit']) {
    const clip = animations.find(clip => clip.name === animDict[name])
    if (clip) lengths[name] = clip.duration
  }
  return lengths
}

/** How fast a quaternion `track` turns into each of its keys from the one before, in radians a second; the first is 0. */
function turnSpeeds({ times, values }) {
  return Array.from(times, (time, i) => {
    if (!i) return 0
    let dot = 0
    for (let k = 0; k < 4; k++) dot += values[i * 4 + k] * values[(i - 1) * 4 + k]
    return 2 * Math.acos(Math.min(1, Math.abs(dot))) / (time - times[i - 1])
  })
}

/** An upper arm swinging faster than this, in radians a second, is raising the gun, not taking its recoil. */
const raising = 1

/** The states whose clips fire: standing, a second way, and crouched, which is also an attack of its own. */
const firingStates = ['attack', 'attack2', 'crouchAttack']

/** The firing moments of clips held in their aim, which their quickened recovery would hide. */
const measured = new WeakMap()

/**
 * The seconds into a firing `clip` when its gun is aimed, once the right arm that raises it has come to rest in the
 * aim, and when it recoils, the moment the right hand jerks fastest after; none for a clip without a right hand. A
 * burst made of the stance is aimed from the start and fires at its first kick.
 */
function firingMoments(clip) {
  if (isBurst(clip.name)) return { aimed: 0, shot: firstKickOf(clip.name) }
  if (measured.has(clip)) return measured.get(clip)
  const { tracks } = clip
  const hand = tracks.find(track => /RightHand\.quaternion$/.test(track.name))
  if (!hand) return null
  const arm = tracks.find(track => /RightArm\.quaternion$/.test(track.name))
  const armSpeeds = arm ? turnSpeeds(arm) : [0]
  const peak = armSpeeds.indexOf(Math.max(...armSpeeds))
  // the arm comes to rest in the aim once it slows to a quarter of its swing
  const aimed = armSpeeds[peak] > raising
    ? arm.times[armSpeeds.findIndex((speed, i) => i > peak && speed < armSpeeds[peak] / 4)] ?? 0 : 0
  const handSpeeds = turnSpeeds(hand)
  let fastest = -1, shot = aimed
  hand.times.forEach((time, i) => {
    if (time < aimed || handSpeeds[i] <= fastest) return
    fastest = handSpeeds[i]
    shot = time
  })
  return { aimed, shot }
}

/**
 * The seconds into each firing clip of `animDict` (`firingStates`) when its gun recoils, so that the shot leaves
 * then. A clip without a right hand is left out.
 */
export function shotMoments(animations, animDict) {
  const moments = {}
  for (const name of firingStates) {
    const clip = animations.find(clip => clip.name === animDict[name])
    const firing = clip && firingMoments(clip)
    if (firing) moments[name] = firing.shot
  }
  return moments
}

/** Seconds into a firing clip before which no shot leaves: the blend into it and a moment held on the aim. */
const aimFor = .5
const heldClips = new WeakMap()

/**
 * `clip` held in its aim until `aimFor` before it fires, its recovery after the shot as much quicker, so that it lasts
 * as long and a shooter fires as often: a clip that fired while it was still blending in from the last showed no aim
 * (owner, 2026-12-02). A clip whose recovery is too short to give half of itself stays as it is.
 */
function heldInAim(clip) {
  if (heldClips.has(clip)) return heldClips.get(clip)
  const firing = firingMoments(clip)
  const { duration } = clip
  const hold = firing ? Math.min(aimFor - firing.shot, (duration - firing.shot) / 2) : 0
  let held = clip
  if (hold > 0) {
    const { aimed, shot } = firing
    const later = time => time <= aimed ? time : time <= shot ? time + hold
      : shot + hold + (time - shot) * (duration - shot - hold) / (duration - shot)
    held = new AnimationClip(clip.name, duration, clip.tracks.map(track => {
      // the aimed pose, kept from when it is reached until the hold ends
      const pose = Array.from(track.createInterpolant().evaluate(aimed))
      const original = Array.from(track.times, (time, i) => [time, track.values.slice(i * pose.length, (i + 1) * pose.length)])
      const before = original.filter(([time]) => time <= aimed)
      const after = original.filter(([time]) => time > aimed).map(([time, value]) => [later(time), value])
      if (before.at(-1)?.[0] !== aimed) before.push([aimed, pose])
      const keys = [...before, [aimed + hold, pose], ...after]
      const times = keys.map(([time]) => time), values = keys.flatMap(([, value]) => Array.from(value))
      return new track.constructor(track.name, times, values)
    }))
    measured.set(held, { aimed: aimed + hold, shot: shot + hold })
  }
  heldClips.set(clip, held)
  return held
}

/**
 * `animations` with each firing clip of `animDict` (`firingStates`) `heldInAim`, but a burst made of the stance, which
 * fires from where the gun already is and would pause in each of its loops.
 */
export function aimedAnimations(animations, animDict) {
  const firing = firingStates.map(name => animDict[name]).filter(name => !isBurst(name))
  return animations.map(clip => firing.includes(clip.name) ? heldInAim(clip) : clip)
}

/** The hit box of a model as a character's body takes it: its depth is its length. */
export function modelSize(mesh) {
  const { x, y, z } = mesh.userData.visibleSize ?? getSize(mesh)
  return { length: z, height: y, width: x }
}

/**
 * How a character on foot looks and sounds in 3D: its model, standing on the body's feet and facing its way, playing
 * the clip of what it does, with its weapon in its hands; its steps on its `ground`, gravel or snow, its blows, the
 * thud of a hit or a landing, sparks where a shot ends, the `flame` of its attack and the flash of each shot at the
 * muzzle of the gun in its hands or, for a gun's barrel, the `cannonFlash` at its `muzzle` (a point of the model) or
 * its `muzzleNode` (a part named so). A model
 * whose feet sink below its soles is drawn `raise` metres higher, or, in a clip of `clipRaise` (by its key of
 * `animDict`), so many metres, the clips playing blended by their weights; dead, an `intact` one, as a gun whose crew has
 * fallen, stays as it stands. It only reads the body.
 */
export default class CharacterModel {
  constructor(body, { mesh, animations = mesh.userData.animations ?? [], animDict = {}, twoHandedWeapon,
    rightHandWeapon, attackSound, attackProfile = 'rifle', flame = null, cannonFlash = null, raise = 0, clipRaise = {},
    deathPose = null,
    impactAt = () => null, partMotion, ground = 'gravel' }) {
    this.body = body
    this.lastSwing = null
    this.sinceSwing = Infinity
    Object.assign(this, { raise, clipRaise, flameKind: flame, impactAt, deathPose })
    this.bounds = new Box3()
    this.mesh = animations.length ? clone(mesh) : mesh.clone()
    if (cannonFlash) {
      const node = cannonFlash.muzzleNode && this.mesh.getObjectByName(cannonFlash.muzzleNode)
      // the barrel runs from the part that holds the muzzle, or, for a point, along the model's front (-z)
      this.cannonMuzzle = (at, way) => {
        if (node) way.subVectors(node.getWorldPosition(at), node.parent.getWorldPosition(way))
        else way.subVectors(this.mesh.localToWorld(at.fromArray(cannonFlash.muzzle)),
          this.mesh.localToWorld(way.fromArray(cannonFlash.muzzle).setZ(cannonFlash.muzzle[2] + 1)))
        way.normalize()
      }
    }
    this.anim = animations.length
      ? new Animator({ mesh: this.mesh, animations, animDict, twoHandedWeapon, rightHandWeapon }) : null
    this.limbPace = new LimbPace(this.mesh)
    this.sounds = []
    const [step, ...variants] = Array.from({ length: stepsRecorded },
      (_, i) => `footstep-${ground}-${String(i + 1).padStart(2, '0')}.mp3`)
    this.stepSound = new Sound(step, { variants, profile: 'footstep', spatial: audioPoint(this) })
    this.impactSound = new Sound('body-impact-01.mp3', { variants: ['body-impact-03.mp3', 'body-impact-04.mp3'], profile: 'impact', spatial: audioPoint(this) })
    this.sounds.push(this.stepSound, this.impactSound)
    if (attackSound) {
      this.attackSound = new Sound(attackSound, { profile: attackProfile, spatial: audioPoint(this) })
      this.sounds.push(this.attackSound)
    }
    if (flame) {
      this.fireSound = new Sound('fire.mp3', { loop: true, volume: .2, profile: 'fire', spatial: audioPoint(this) })
      this.sounds.push(this.fireSound)
      import('/core3d/Particles.js').then(particles => {
        if (this.ended) return
        this.flame = new particles.Flame({ num: 25, size: flame.weaponMuzzle ? .65 : 5,
          minRadius: 0, maxRadius: .5, minVelocity: 2.5, maxVelocity: 5 })
        this.flame.mesh.material.opacity = 0
        this.flame.mesh.visible = false
      }).catch(error => failOptionalEffect(this, 'fire effect', error))
    }
    this.clip = null
    // each figure goes through a repeating clip from its own point of it, at ease at its own pace, so that a crowd
    // of the same model never moves as one (owner)
    this.phase = Math.random()
    this.actions.idle?.setEffectiveTimeScale(1 + (2 * Math.random() - 1) * idlePaceSpread)
    this.walked = 0
    this.seen = { shots: body.shotsFired, hits: body.hitsTaken, airborne: body.airborne, alive: body.alive }
    this.place()
    this.partMotion = partMotion?.(this.mesh, body)
    this.play(this.chooseClip())
    this.anim?.mixer.update(0)
  }

  get actions() {
    return this.anim?.actions ?? {}
  }

  place() {
    const { body, mesh } = this
    mesh.position.set(body.x, body.feet + this.lift(), body.z)
    // the model faces -z, the body +x at yaw 0
    mesh.rotation.set(0, body.yaw - Math.PI / 2, 0, 'YXZ')
  }

  /** How much higher than the body's feet the model is drawn now, by the clips playing. */
  lift() {
    let lift = 0, weights = 0
    for (const [key, action] of Object.entries(this.actions)) {
      const weight = action.isRunning?.() ? action.getEffectiveWeight() : 0
      lift += weight * (this.clipRaise[key] ?? this.raise)
      weights += weight
    }
    return weights ? lift / weights : this.raise
  }

  /** The clip of what the body does now, or the one playing when it has none for that. */
  chooseClip() {
    const { body, actions } = this
    const has = name => name in actions
    // one killed crouched falls from his knees, if he has such a fall
    if (body.dead) return this.clip === 'crouchDead' || body.crouched && has('crouchDead') ? 'crouchDead' : 'dead'
    if (body.hurt > 0 && has('hit')) return 'hit'
    if (body.state === 'attack' && body.swing) {
      const { kind } = body.swing
      return kind === 'attack' && body.crouched && has('crouchAttack') ? 'crouchAttack' : kind
    }
    if (body.airborne) {
      if (body.leap > 0 || body.vy > 0) return has('jump') ? 'jump' : this.clip
      return has('fall') ? 'fall' : this.clip
    }
    if (body.crouched && body.state !== 'move' && has('crouch')) return 'crouch'
    if (body.aiming && has('aimIdle')) {
      if (body.state === 'move') return body.running && has('aimRun') ? 'aimRun' : has('aimWalk') ? 'aimWalk' : 'aimIdle'
      return 'aimIdle'
    }
    if (body.state === 'move') return body.running && has('run') ? 'run' : has('walk') ? 'walk' : 'idle'
    return 'idle'
  }

  /** Blends into `name`; going backwards, a walk, run or jump plays back to front. */
  play(name) {
    const backwards = ['walk', 'run', 'aimWalk', 'aimRun', 'jump'].includes(name) && this.body.steering.ahead < 0
    if (name === this.clip && backwards === this.backwards) return
    const previous = this.actions[this.clip]
    if (swings.includes(this.clip)) {
      this.lastSwing = this.clip
      this.sinceSwing = 0
    }
    // a swing begun again as soon as the last one ended, as held fire does, goes on as one clip in a loop: no blend
    // back through the pose between, which a clip shorter than the blend would never leave
    const again = name === this.lastSwing && this.sinceSwing < fade
    // a walk breaking into a run, or a run slowing to a walk, takes the step it is at and quickens or slows it (owner,
    // 2026-12-06), not a step from its own start, which jerks the legs
    const stride = gaits.includes(this.clip) && gaits.includes(name) && previous?.isRunning() ? previous : null
    this.clip = name
    this.backwards = backwards
    const action = this.actions[name]
    if (!action) {
      if (name === 'idle' && this.actions.walk) {
        this.anim.mixer.stopAllAction()
        this.actions.walk.reset().play()
        this.actions.walk.paused = true
      } else if (previous) previous.paused = true
      return
    }
    action.reset()
    // a burst longer than its clip shakes on in a loop until it ends, standing or crouched (owner, 2026-12-02)
    const burst = swings.includes(name) && this.body.swing?.length > action.getClip().duration
    // an attack of its own, as a dance move, is played once too
    const playedOnce = !burst && (once.includes(name) || name === this.body.swing?.kind)
    action.setLoop(playedOnce ? LoopOnce : LoopRepeat, Infinity)
    action.clampWhenFinished = true
    // a clip keeps its own pace, as a run made of a faster walk
    action.setEffectiveTimeScale((backwards ? -1 : 1) * Math.abs(action.timeScale || 1))
    const phase = stride && stride !== action ? stride.time / stride.getClip().duration : this.phase
    if (!playedOnce && !swings.includes(name)) action.time = phase * action.getClip().duration
    else if (backwards) action.time = action.getClip().duration
    if (again) {
      previous?.stop()
      action.setEffectiveWeight(1)
    } else if (previous && previous !== action) action.crossFadeFrom(previous, fade, Boolean(stride))
    action.play()
  }

  /** Ground the final pose, keeping destroyed armor level. */
  showDeath(dt, limbsMoved) {
    const { body, mesh, deathPose } = this
    if (deathPose === 'intact') return
    const fall = this.actions[this.clip === 'crouchDead' ? 'crouchDead' : 'dead']
    if (!fall) {
      const t = Math.min(body.stateTime / .9, 1)
      const ease = smoothstep(t)
      const airborne = body.altitude && body.feet > body.supportHeight + .01
      this.settled = airborne ? 0 : Math.min((this.settled ?? 0) + dt / .55, 1)
      if (deathPose === 'armor') {
        if (!this.partMotion?.paintedWreck) this.charWreck()
      } else mesh.rotation.z = 1.45 * ease
    }
    // Ground the actual deformed skin, including a long gun, and cache its held final pose.
    if (!this.lies && (limbsMoved || this.groundOffset === undefined)) {
      this.lies = Boolean(fall?.paused || (!fall && body.stateTime >= .9 && this.settled === 1))
      const lowest = this.lowest(this.lies)
      const aboveGround = body.altitude && body.feet > body.supportHeight + .01
      this.groundOffset = !Number.isFinite(lowest) ? 0 : aboveGround
        ? Math.max(0, body.supportHeight - lowest) : body.feet - lowest
    }
    mesh.position.y += this.groundOffset
  }

  /**
   * How low the model reaches, in the coordinates of its parent, as the body's feet are, for a parent may ride raised,
   * as a train does; `exactly`, by its every vertex, or while it falls by the outermost ones, which a phone can afford.
   */
  lowest(exactly) {
    const { mesh, bounds } = this
    mesh.updateMatrixWorld(true)
    if (mesh.parent) toParent.copy(mesh.parent.matrixWorld).invert()
    else toParent.identity()
    return exactly ? bounds.setFromObject(mesh, true).applyMatrix4(toParent).min.y : lowestPoint(mesh, toParent)
  }

  charWreck() {
    if (this.wreckMaterials) return
    this.wreckMaterials = []
    const char = original => {
      const material = original.clone()
      material.color?.multiplyScalar(.28)
      this.wreckMaterials.push(material)
      return material
    }
    this.mesh.traverse(part => {
      if (part.isMesh) part.material = Array.isArray(part.material) ? part.material.map(char) : char(part.material)
    })
  }

  showWreckFire(dt, t) {
    const { mesh, body } = this
    if (!mesh.parent) return
    const { height, length } = body.size
    this.wreckFlames ??= wreckFire(mesh, [0, height * .53, length * .27])
    this.wreckFlames.update(dt, t)
  }

  update(dt, t) {
    const { body, seen } = this
    const before = was.copy(this.mesh.position)
    this.place()
    this.partMotion?.update()
    this.sinceSwing += dt
    this.play(this.chooseClip())
    // the right hand lets go of the gun to throw a grenade, or to salute, and the left holds it
    this.anim?.grip?.holdLeft(this.clip === 'throw')
    this.anim?.grip?.holdUpright(this.clip === 'salute')
    // a pistol has no left hand to take it: it is put away while the right hand salutes
    if (this.anim?.rightHandWeapon) this.anim.rightHandWeapon.visible = this.clip !== 'salute'
    const limbs = this.limbPace.due(dt)
    if (limbs !== null) this.anim?.update(limbs)
    if (body.dead) {
      this.showDeath(dt, limbs !== null)
      if (this.deathPose === 'armor') optionalEffect(this, 'wreck fire', () => {
        if (body.state !== 'wreck') this.showWreckFire(dt, t)
        else if (this.wreckFlames) {
          this.wreckFlames.dispose()
          this.wreckFlames = undefined
        }
      })
    }
    if (body.shotsFired > seen.shots) this.strike()
    if (body.hitsTaken > seen.hits || (seen.airborne && !body.airborne && body.alive))
      optionalEffect(this, 'impact sound', () => this.impactSound.play())
    optionalEffect(this, 'footsteps', () => this.step(before))
    optionalEffect(this, 'hit particles', () => this.ricochet?.expand({ velocity: 1.2, maxRounds: 5, gravity: .02 }))
    optionalEffect(this, 'fire effect', () => this.burn(dt, t))
    optionalEffect(this, 'muzzle flash', () => this.flashMuzzle(dt))
    Object.assign(seen, { shots: body.shotsFired, hits: body.hitsTaken, airborne: body.airborne, alive: body.alive })
  }

  /** A step sounds each stride it walks on the ground. */
  step(before) {
    const { body } = this
    if (body.dead || body.altitude || body.airborne || this.deathPose === 'armor' || body.state !== 'move') {
      this.walked = 0
      return
    }
    this.walked += before.distanceTo(this.mesh.position)
    const stride = Math.max(.25, body.size.height * .4)
    if (this.walked < stride) return
    this.walked %= stride
    this.stepSound.play()
  }

  /**
   * Its flame burns while it attacks with one of the flame's `kinds`; it pours from its weapon's muzzle,
   * `weaponMuzzle`, or else ahead from its hands.
   */
  burn(dt, t) {
    const { flame, body } = this
    if (!flame) return
    const { kinds = ['attack', 'attack2'], weaponMuzzle } = this.flameKind
    const { swing } = body
    const burning = body.state === 'attack' && body.alive && kinds.includes(swing?.kind)
    if (burning && !this.burning) {
      // a flame from a weapon's muzzle is placed in the world, so it burns in the scene, not in a parent that rides
      const holder = weaponMuzzle ? sceneOf(this.mesh) : this.mesh.parent
      holder?.add(flame.mesh)
      flame.reset({ pos: this.mesh.position, unitAngle: weaponMuzzle ? .12 : .5 })
    }
    if (burning) {
      flame.mesh.position.copy(this.mesh.position)
      flame.mesh.rotation.copy(this.mesh.rotation)
      flame.mesh.rotateX(Math.PI)
      if (weaponMuzzle) {
        this.anim.muzzle.getWorldPosition(flame.mesh.position)
        this.anim.twoHandedWeapon.getWorldQuaternion(flame.mesh.quaternion)
      } else {
        flame.mesh.translateY(-1.2)
        flame.mesh.translateZ(1.75)
      }
    }
    this.burning = burning
    flame.mesh.visible = burning
    if (burning) flame.update(dt, t, { max: body.reach, loop: true })
    this.fireSound?.setPlaying(burning)
  }

  /**
   * The point `at` of its muzzle and the unit `way` out of it, a cannon's or that of the gun in its hands, whose +z
   * runs along the barrel; false with no muzzle, as with a flamethrower, whose flame is its fire, or with empty hands.
   */
  muzzleAt(at, way) {
    if (this.cannonMuzzle) {
      this.cannonMuzzle(at, way)
      return true
    }
    const muzzle = !this.flameKind && this.anim?.muzzle
    if (!muzzle) return false
    muzzle.getWorldPosition(at)
    muzzle.getWorldDirection(way)
    return true
  }

  /** Its gun's flash burns on at the muzzle, lit by each shot it fires; it shows none once the body is dead. */
  flashMuzzle(dt) {
    const { body, muzzleFlash } = this
    // with nothing burning or fired its place is not looked for, up the bones of the arm
    if (muzzleFlash?.mesh.parent && !muzzleFlash.mesh.visible && body.shotsFired <= this.seen.shots) return
    const at = this.flashPoint ??= new Vector3(), way = this.flashWay ??= new Vector3()
    if (!this.muzzleAt(at, way)) {
      if (this.muzzleFlash) this.muzzleFlash.mesh.visible = false
      return
    }
    const flash = this.muzzleFlash ??= new BarrelFlash(this.cannonMuzzle ? barrelFlashes.cannon : barrelFlashes.smallArm)
    // placed by its muzzle's point of the world, it burns in the scene, not in a parent that rides
    if (!flash.mesh.parent) sceneOf(this.mesh)?.add(flash.mesh)
    // a blow or a throw is no shot
    if (body.shotsFired > this.seen.shots && body.reach > shotReach) flash.fire(at, way)
    flash.update(dt, { at, way, hidden: !body.alive })
  }

  strike() {
    optionalEffect(this, 'shot sound', () => this.attackSound?.play())
    return optionalEffect(this, 'shot impact', () => this.showShotImpact())
  }

  async showShotImpact() {
    const { body } = this
    if (body.reach <= shotReach || !body.strike) return
    const scene = this.mesh.parent
    if (this.ended || !scene) return
    const { from, to, target } = body.strike
    const direction = { x: to.x - from.x, y: to.y - from.y, z: to.z - from.z }
    const distance = Math.hypot(direction.x, direction.y, direction.z)
    // Include the hit face despite rounding of the body's plain-coordinate endpoint.
    const impact = target ? null : this.impactAt(from, direction, distance + .001)
    if (!target && !impact) return
    if (!this.ricochet) {
      const [{ default: Particles }, { shootDecals }] = await Promise.all([
        import('/core3d/Particles.js'), import('/core3d/decals.js'),
      ])
      if (this.ended || this.mesh.parent !== scene) return
      this.ricochet ??= new Particles({ num: 100, size: .05, unitAngle: .2 })
      this.shootDecals = shootDecals
    }
    this.ricochet.reset({ pos: new Vector3(to.x, to.y, to.z), unitAngle: .2, color: target ? 0x8a0303 : 0xcccccc })
    scene.add(this.ricochet.mesh)
    if (impact) this.shootDecals(impact, { scene, color: 0x000000 })
  }

  end() {
    if (this.ended) return
    this.ended = true
    this.wreckMaterials?.forEach(material => material.dispose())
    this.partMotion?.dispose()
    optionalEffect(this, 'wreck fire cleanup', () => this.wreckFlames?.dispose())
    for (const effect of [this.ricochet, this.flame, this.muzzleFlash]) {
      if (!effect) continue
      optionalEffect(effect, 'effect cleanup', () => {
        const { mesh } = effect
        mesh.geometry.dispose()
        mesh.material.map?.dispose()
        mesh.material.dispose()
        mesh.removeFromParent()
      })
    }
  }
}
