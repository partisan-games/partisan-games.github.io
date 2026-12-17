import StandingSprite from '/core/actor/sprites/StandingSprite.js'
import Sound from '/core/io/audio/SoundSource.js'
import uprisingArt from '/core/actor/soldiers/uprisingArt.js'
import ArtClip from '/core/actor/sprites/ArtClip.js'
import { partisanCrewDeath, italianCrewDeath } from '/core/actor/soldiers/actionArt.js'

/**
 * How a gun crew looks and sounds, partisan or `italian`, drawn facing right: standing by, loading with the sound of
 * the ramrod, and firing, which plays the shot and then its recoil. It only reads the body.
 */
export default class CannonCrewSprite extends StandingSprite {
  constructor(body, { italian = false, projection, camera }) {
    const reactions = italian ? italianCrewDeath : partisanCrewDeath
    super(body, italian ? uprisingArt.italianCrew : uprisingArt.partisanCrew, { projection, camera, hitArt: reactions })
    this.loadSound = new Sound('cannon-load.mp3', { volume: .65, profile: 'cannon', spatial: { getPosition: () => this.position } })
    this.sounds.push(this.loadSound)
    this.deathArt = new ArtClip(reactions)
    this.children.push(this.deathArt)
  }

  update(dt) {
    super.update(dt)
    const { body, art } = this
    const { state, stateTime } = body
    if (body.dead) {
      this.loadSound.stop()
      return
    }
    if (state !== 'load') this.loadSound.stop()
    else if (this.seenState !== 'load') this.loadSound.play()
    this.seenState = state
    const fired = state === 'attack' && stateTime >= art.durations.attack
    this.clip = state === 'attack' ? fired ? 'recoil' : 'attack' : state
    this.clipTime = fired ? stateTime - art.durations.attack : stateTime
    this.loop = state === 'idle'
  }

  render(ctx) {
    if (!this.shown) return
    if (this.renderHit(ctx)) return
    if (this.body.dead) {
      const [width, height] = this.deathArt.art.referenceSize
      this.deathArt.draw(ctx, {
        name: 'dead', time: this.body.stateTime, x: this.x, y: this.y + this.height / 2,
        scaleX: this.width / width, scaleY: this.height / height, flip: this.flipY,
      })
      return
    }
    super.render(ctx)
  }
}
