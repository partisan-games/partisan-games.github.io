import { LoopOnce, Vector3 } from 'three'
import { loadedModel } from '/core3d/assets/models.js'
import CharacterModel from '/core3d/actor/characters/CharacterModel.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'
import optimizeGeometry from '/core3d/assets/optimizeGeometry.js'
import { workerClothDress, workerClothMaps, workerClothTones } from '/core3d/actor/characters/workerCloth.js'
import { mountMetalPipe, smoothPipeSwing, pipeSwingName } from './WorkerPipe.js'
import { description as worker } from './Worker.js'
import { variants, workerCapSlot, workerFace } from './partisanLooks.js'
import { dressWorkerCap } from './WorkerCap.js'

/** Ways to stand and wait, one for each companion in turn, so they do not all move alike; one stretches. */
export const standingIdles = ['Idle', 'Dwarf Idle', worker.animDict.idle]
const animDict = { ...worker.animDict, idle: standingIdles[0], restIdle: standingIdles[1],
  // the pipe swing eases from this pose
  swingRest: worker.animDict.idle, run: 'Running', attack: pipeSwingName,
  crouchWalk: 'Crouched Walking', crouchIdle: 'Crouching Idle', crouchRest: 'Crouch Idle',
  crouchPeek: 'Crouch Look Around Corner', crouchUp: 'Crouched To Standing', crouchDown: 'Standing To Crouched',
  injuredIdle: 'Injured Idle', hit: 'Hit Reaction' }
/**
 * A prisoner of the camp: the worker's model with the crouching, resting, peering, getting-up and crouching-down
 * recordings, a wounded man's way of standing, and a flinch from a hit he survives standing.
 */
export const description = { ...worker, model: { ...worker.model, animDict }, animDict }
export const models = [description.model]

const toe = new Vector3()

/** `man`'s face over `clothes` of the worker's variations, without their cloth and cap, which are dressed apart. */
const prisonerOutfit = (man, clothes) =>
  ({ ...Object.fromEntries(Object.entries(clothes).filter(([slot]) => !(slot in workerClothMaps) && slot !== workerCapSlot)),
    [workerFace.slot]: `resistance-fighter/prisoners-pixel-art/${man}.webp` })

/** His own face over the clothes and cap of the worker's variation `id`, on the common cloth in its tones. */
function prisonerLook(name, height, breadth, id) {
  const { pixelMaps, outfit: clothes, cap } = variants[id]
  const outfit = prisonerOutfit(name.toLowerCase(), { ...clothes, ...pixelMaps })
  const cloth = workerClothDress(workerClothTones[id])
  return { name, height, breadth, outfit, dress(mesh, textures) {
    dressFighter(mesh, outfit, textures)
    dressWorkerCap(mesh, cap, textures)
    cloth(mesh)
  } }
}

/**
 * The three men who break out with the player, each with his own face and proportions, in clothes of the worker's
 * variations (owner, 2026-12-03): Ilija in the green shirt, as the wool one is no more (owner, 2026-12-20), Petar in the worker's pixel art one, as the blue one is no
 * more (owner, 2026-12-06), Jovan in the brown pixel art one, as the worker's own is no look of the catalogue.
 */
export const prisonerLooks = [
  prisonerLook('Ilija', 1.70, 1.09, 'zelenkasti'),
  prisonerLook('Petar', 1.82, .94, 'plava'),
  prisonerLook('Jovan', 1.76, 1, 'smedja'),
]
/** The prisoners' faces, which other men in the worker's clothes can wear too. */
export const prisonerFaces = prisonerLooks.map(({ outfit }) => outfit[workerFace.slot])

/** Keep every crouching recording on the same horizontal origin; the controller moves the body. */
function alignCrouch(clip, idle, inPlace = false) {
  const animation = clip.clone()
  const origin = idle.tracks.find(track => track.name === 'mixamorigHips.position').values
  const root = animation.tracks.find(track => track.name === 'mixamorigHips.position')
  const x = root.values[0], z = root.values[2]
  for (let i = 0; i < root.values.length; i += 3) {
    root.values[i] = origin[0] + (inPlace ? 0 : root.values[i] - x)
    root.values[i + 2] = origin[2] + (inPlace ? 0 : root.values[i + 2] - z)
  }
  return animation
}

/** How far forward the hips of `clip` have gone at `time` since its start, in the model's units. */
/** How far the recorded hips have gone `time` seconds into `clip`, in its units: `ahead` and to the right `side`. */
function hipsShift(clip, time) {
  const root = clip.tracks.find(track => track.name === 'mixamorigHips.position')
  const [x, , z] = root.createInterpolant().evaluate(time)
  // the recording faces +z, so its +x is the man's left
  return { ahead: z - root.values[2], side: root.values[0] - x }
}

/** A character whose steps are quieter while he crouches. */
export class PrisonerFootsteps extends CharacterModel {
  step(before) {
    this.stepSound.volume = this.body.crouched ? .22 : 1
    super.step(before)
  }
}

/**
 * A prisoner as `prisonerLooks[index]`, with a metal pipe, of a `build`, his height and breadth, by default his own, and
 * dressed by `dress` of his mesh, by default in his own clothes with his `textures`: his crouching rests start at different moments and tempos
 * from the others', getting up or down follows his `posture`, and wounded he stands as one.
 */
export default class PrisonerModel extends PrisonerFootsteps {
  constructor(body, { index, textures, build = prisonerLooks[index],
    dress = mesh => prisonerLooks[index].dress(mesh, textures), ...options }) {
    const mesh = loadedModel(description.model)
    const { animDict } = description
    const source = mesh.userData.animations
    const idle = source.find(clip => clip.name === animDict.crouchIdle)
    const swing = smoothPipeSwing(source)
    // getting up starts from the very crouch he rests in, so his feet do not glide into another stance first
    const recordedStand = source.find(clip => clip.name === animDict.crouchUp)
    // played in place: the body itself takes the recorded step, so the planted foot stays put
    const stand = alignCrouch(recordedStand, idle, true)
    const recordedCrouch = source.find(clip => clip.name === animDict.crouchDown)
    const animations = source.map(clip => {
      if (clip.name === pipeSwingName) return swing
      if (clip.name === animDict.crouchUp) return stand
      if (clip.name === animDict.crouchDown) return alignCrouch(clip, idle, true)
      if (clip.name === animDict.crouchWalk) return alignCrouch(clip, idle, true)
      if ([animDict.crouchRest, animDict.crouchPeek].includes(clip.name)) return alignCrouch(clip, idle)
      return clip
    })
    body.actions.attack = swing.duration
    const hit = source.find(clip => clip.name === animDict.hit)
    if (hit) body.actions.hit = hit.duration
    super(body, { mesh, animations,
      animDict: { ...animDict, idle: standingIdles[index % standingIdles.length] }, ...options })
    this.mesh.scale.multiplyScalar(build.height / 1.8)
    this.mesh.scale.x *= build.breadth
    dress(this.mesh)
    optimizeGeometry(this.mesh)
    mountMetalPipe(this.mesh, { tipLength: .32 })
    this.recorded = { crouchUp: recordedStand, crouchDown: recordedCrouch }
    this.toes = ['Left', 'Right'].map(side => this.mesh.getObjectByName(`mixamorig${side}ToeBase`))
    this.idlePhases = {}
    for (const state of ['idle', 'crouchIdle', 'crouchRest']) {
      this.idlePhases[state] = this.actions[state].getClip().duration * index / prisonerLooks.length
      this.actions[state].time = this.idlePhases[state]
      this.actions[state].setEffectiveTimeScale(.94 + index * .06)
    }
  }

  /**
   * How far, in metres, the body has stepped `time` seconds into getting up or crouching down, as the recording moves
   * his hips, `ahead` and to his right `side`: up he steps forward and a little aside, down back about as far, so he
   * keeps his place in the group and his feet do not slide.
   */
  postureShift(name, time) {
    const { ahead, side } = hipsShift(this.recorded[name], time)
    return { ahead: ahead * this.hipsScale, side: side * this.hipsScale }
  }

  update(dt, t) {
    super.update(dt, t)
    if (this.body.alive) this.keepToesOnGround()
  }

  /**
   * His toes may go under the ground, while one pose fades into the next (up to 7 cm crouching down from a standing
   * rest) and in Dwarf Idle, recorded on a shorter figure (8 cm); he is raised just enough to stand on them.
   */
  keepToesOnGround() {
    this.mesh.updateMatrixWorld(true)
    const lowest = Math.min(...this.toes.map(bone => bone.getWorldPosition(toe).y))
    if (lowest < this.body.feet) this.mesh.position.y += this.body.feet - lowest
  }

  /**
   * The step of getting up or crouching down as far as the shown pose has turned into its recording: while the
   * recording fades in over the pose before it, the body steps only that share, so the foot he stands on stays put.
   */
  shownPostureShift(name, time) {
    const { ahead, side } = this.postureShift(name, time)
    const weight = this.actions[name]?.getEffectiveWeight() ?? 1
    return { ahead: ahead * weight, side: side * weight }
  }

  /** How long getting up and crouching down take, as recorded. */
  get postureDurations() {
    return { crouchDown: this.actions.crouchDown.getClip().duration, crouchUp: this.actions.crouchUp.getClip().duration }
  }

  /** How many metres a unit of the recorded hips is: the scales of everything between the hips and the whole. */
  get hipsScale() {
    let scale = 1
    for (let part = this.mesh.getObjectByName('mixamorigHips').parent; part !== this.mesh.parent; part = part.parent)
      scale *= part.scale.z
    return scale
  }

  play(name) {
    const changed = name !== this.clip
    super.play(name)
    if (name === 'run') this.actions.run.setEffectiveTimeScale(Math.max(.85, Math.min(1.15,
      Math.hypot(this.body.vx, this.body.vz) / 4)))
    if (changed && ['idle', 'crouchIdle', 'crouchRest'].includes(name)) this.actions[name].time = this.idlePhases?.[name] ?? 0
    if (this.body.posture?.name === name) {
      this.actions[name].setLoop(LoopOnce, 1)
      this.actions[name].paused = true
      this.actions[name].time = this.body.posture.time
    }
  }

  chooseClip() {
    const { body } = this
    if (body.alive && !body.swing && body.posture) return body.posture.name
    if (body.alive && !body.swing && body.crouched)
      return body.state === 'move' ? 'crouchWalk' : (body.waitPose ?? 'crouchIdle')
    const clip = super.chooseClip()
    return clip === 'idle' && this.wounded ? 'injuredIdle' : clip
  }

  /** Hit down to under half his health, he stands bent over his wound. */
  get wounded() {
    return this.body.health.current < this.body.health.maximum / 2
  }
}
