import { AnimationMixer, LoopOnce, Vector3 } from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { loadedModel } from '/core3d/assets/models.js'
import TwoHandedGrip from '/core3d/actor/characters/TwoHandedGrip.js'

/** `clip` playing where the figure stands: its hips keep their first place across the floor. */
function inPlace(clip) {
  const animation = clip.clone()
  const root = animation.tracks.find(track => track.name === 'mixamorigHips.position')
  if (!root) return animation
  for (let i = 0; i < root.values.length; i += 3) {
    root.values[i] = root.values[0]
    root.values[i + 2] = root.values[2]
  }
  return animation
}

/**
 * The fighter the player plays, of a character `description` with a gun in both hands, drawn whole in its own `scene`
 * as the Crveni krst prisoner is: it stands, walks and fires as the player's body does, and the first-person `camera`
 * sits `eye.ahead` metres in front of its head and `eye.down` below it, raised and lowered as the body aims.
 */
export default class FighterAvatar {
  constructor(body, scene, camera, description, eye = { ahead: .137, down: .034 }) {
    this.eye = eye
    const source = loadedModel(description.model)
    this.body = body
    this.camera = camera
    this.model = clone(source)
    description.dress?.(this.model)
    scene.add(this.model)
    this.model.updateMatrixWorld(true)
    this.head = this.model.getObjectByName('mixamorigHead')
    // the camera sits in the head, which would hide what the hands hold
    this.head.scale.setScalar(.001)
    this.headPosition = new Vector3()
    this.grip = new TwoHandedGrip(this.model, description.twoHandedWeapon)
    this.mixer = new AnimationMixer(this.model)
    const clips = new Map((source.userData.animations ?? []).map(clip => [clip.name, clip]))
    const { animDict } = description
    this.actions = Object.fromEntries(['idle', 'walk', 'attack'].map(state => {
      const clip = clips.get(animDict[state]) ?? clips.get(animDict.idle)
      return [state, this.mixer.clipAction(inPlace(clip))]
    }))
    this.update(0)
  }

  update(dt) {
    const { body } = this
    this.model.visible = body.alive
    if (!body.alive) return

    const { swing } = body
    const firing = swing && swing.kind !== 'throw'
    const action = this.actions[firing ? 'attack' : body.moving ? 'walk' : 'idle']
    // each swing of a held trigger plays the burst again
    if (action !== this.action || (firing && swing !== this.swing)) {
      action.reset()
      if (firing) action.setLoop(LoopOnce, 1).setEffectiveTimeScale(action.getClip().duration / swing.length)
      if (this.action !== action) this.action?.stop()
      action.play()
      this.action = action
    }
    this.swing = swing
    this.mixer.update(dt)
    this.model.updateMatrixWorld(true)
    this.grip.fitHands()

    this.head.getWorldPosition(this.headPosition)
    this.camera.position.copy(this.headPosition)
    this.camera.position.y -= this.eye.down
    this.camera.position.z -= this.eye.ahead
    this.camera.rotation.x = body.pitch
  }
}
