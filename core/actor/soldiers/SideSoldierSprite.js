import BodySprite from '../sprites/BodySprite.js'
import ArtClip, { atlasAssetSize } from '../sprites/ArtClip.js'
import BulletSprite from '../projectiles/BulletSprite.js'
import GrenadeSprite from '../projectiles/GrenadeSprite.js'
import MuzzleFlash, { flashWidths } from '../effects/MuzzleFlash.js'
import FallingBlood from '../effects/FallingBlood.js'
import Sound from '/core/io/audio/SoundSource.js'
import { playGunfire } from '/core/actor/gunSounds.js'

/** Metres between two footsteps. */
const stepEvery = .8
/** Below this speed, in metres a second, he is not moving. */
const still = .025
/** From this speed, in metres a second, one drawn both walking and running runs: where people break into a run. */
const runFrom = 2
/** Seconds and screen pixels a hit shakes a figure that has no hit drawn. */
const flinch = { seconds: .32, pixels: 2 }
const footsteps = ['footstep-gravel-02.mp3', 'footstep-gravel-03.mp3', 'footstep-gravel-04.mp3']

/**
 * How a soldier seen from the side looks and sounds, from his atlas `art` of standard clips, the same in every game of
 * that view and upright also in a game seen from above; clips drawn in other atlases come from `art.parts`. At ease
 * (`idle`), aiming (`aim`), walking (`walk`) or running (`run`), the one he is drawn in, or both and running from
 * `runFrom`, as far as he goes (a clip's own `stride` metres a cycle, or `art.stride`), walking left in its own clip
 * (`walkLeft`) where one is drawn and else in the mirrored walk, kneeling (`kneel`) or rising
 * (`standUp`), either played backwards for the other, firing level (`attack`) or raised (`raisedAttack`) with his
 * `art.sound` and a flash where the clip marks its `muzzle`, then aiming or at ease till the next shot, or throwing his
 * grenade for as long as his throw lasts, reloading (`reload`), doing his role's own action (`special`), hit (`hit`)
 * and fallen (`dead`), with the thud of `art.hitSound` and the blood of one who `art.bleeds`. Crouched, each shows its
 * crouching clip where one is drawn: `crouch` at ease, `crouchWalk`, `crouchAttack`, `crouchHit`, `crouchDead`. In
 * every atlas his body's box, `bounds`, is as tall as his body and stands on its bottom.
 */
export default class SideSoldierSprite extends BodySprite {
  constructor(body, { art, projection, camera, z, gameAssets = camera?.gameAssets }) {
    const size = part => atlasAssetSize(projection.length(body.size.height), part.bounds[3] - part.bounds[1])
    super(body, art.src, { projection, camera, z, hitReaction: false, gameAssets, assetSize: gameAssets && size(art) })
    this.art = art
    this.sheets = [art, ...art.parts ?? []].map(part => new ArtClip(part, { gameAssets, assetSize: gameAssets && size(part) }))
    this.children.push(...this.sheets)
    const muzzle = this.sheetOf('attack')?.art.clips.attack.muzzle ?? this.sheetOf('crouchAttack')?.art.clips.crouchAttack.muzzle
    if (muzzle) {
      this.flash = new MuzzleFlash(camera ?? { cameraX: 0, cameraY: 0 })
      this.children.push(this.flash)
    }
    if (body.grenade) this.children.push(new GrenadeSprite(body.grenade, { projection, camera }))
    if (art.bleeds) {
      this.blood = new FallingBlood({ fallTime: this.seconds('dead') })
      this.children.push(this.blood)
    }
    const spatial = { getPosition: () => this.position }
    if (art.sound) {
      this.shotSound = new Sound(art.sound, { profile: 'rifle', volume: art.soundVolume ?? 1, spatial })
      this.sounds.push(this.shotSound)
    }
    if (art.hitSound) {
      this.hitSound = new Sound(art.hitSound, { profile: 'impact', spatial })
      this.sounds.push(this.hitSound)
    }
    this.stepSound = new Sound('footstep-gravel-01.mp3', { variants: footsteps, profile: 'footstep',
      volume: art.stepVolume ?? .2, spatial })
    this.sounds.push(this.stepSound)
    this.seen = { shots: body.shotsFired, hits: body.hitsTaken, alive: body.alive }
    /** Seconds since his last shot and hit. */
    this.sinceShot = this.sinceHit = Infinity
    this.elapsed = 0
    /** Metres walked, so the feet step as far as he goes instead of sliding at another pace. */
    this.walked = 0
    this.stepped = 0
    /** How far he had risen from kneeling, from 0 to 1, when last alive. */
    this.risen = 0
  }

  /** The atlas that draws clip `name`. */
  sheetOf(name) {
    return this.sheets.find(sheet => sheet.art.clips[name])
  }

  has(name) {
    return Boolean(this.sheetOf(name))
  }

  seconds(name) {
    return this.sheetOf(name).seconds(name)
  }

  /** The way he faces on the screen: 1 right, -1 left. */
  get way() {
    return this.body.forward
  }

  get movementSpeed() {
    return Math.hypot(this.body.vx, this.body.vz ?? 0)
  }

  update(dt) {
    super.update(dt)
    const { body, seen } = this
    this.elapsed += dt
    const moved = this.movementSpeed * dt
    this.walked += moved
    this.stepped += moved
    if (body.alive && this.stepped >= stepEvery) {
      this.stepped %= stepEvery
      this.stepSound.play()
    }
    if (body.alive && body.kind.kneel) {
      const rising = Math.min(1, body.stateTime / body.kind.kneel.rise)
      this.risen = body.standing ? 1 : body.state === 'standUp' ? rising : body.state === 'kneel' ? 1 - rising : 0
    }
    this.sinceShot += dt
    const hit = body.hitsTaken > seen.hits
    this.sinceHit = hit ? 0 : this.sinceHit + dt
    if (hit && body.alive || seen.alive && body.dead) this.hitSound?.play()
    if (seen.alive && body.dead) this.blood?.start({ x: this.x + 5, y: this.y - 10, groundY: this.y + this.height / 2,
      groundX: this.x + this.way * this.width * .2, width: this.width, height: this.height })
    if (body.shotsFired > seen.shots) {
      this.sinceShot = 0
      playGunfire(this.shotSound, seen.shots, body.shotsFired, this.art.shotsPerSound)
      if (this.flash) this.startFlash()
    }
    Object.assign(seen, { shots: body.shotsFired, hits: body.hitsTaken, alive: body.alive })
    if (body.dead || body.state !== 'attack') this.flash?.hide()
    this.syncViews(body.bullets?.projectiles ?? [], bullet => new BulletSprite(bullet, this.projection))
  }

  /**
   * The flash at the muzzle his shot's clip marks, pointing the way the barrel does, as wide as the clip says in metres
   * or a small arm's, at his scale now.
   */
  startFlash() {
    const { muzzle } = this.sheetOf(this.attackName)?.art.clips[this.attackName] ?? {}
    if (!muzzle) return
    const { art, way } = this
    const { x, y } = this.anchorAt(art)
    const scale = this.scaleOf(art)
    const angle = muzzle.angle ?? 0
    this.flash.start({ x: x + way * (muzzle.x - art.anchor.x) * scale, y: y + (muzzle.y - art.anchor.y) * scale },
      way > 0 ? angle : Math.PI - angle, this.projection.length(muzzle.flash ?? flashWidths.smallArm))
  }

  /** The clip `name` as he stands or crouches now: crouched, its crouching clip where one is drawn. */
  pose(name) {
    const crouching = name === 'idle' ? 'crouch' : 'crouch' + name[0].toUpperCase() + name.slice(1)
    if (this.body.crouched && this.has(crouching)) return crouching
    return this.has(name) || !this.has(crouching) ? name : crouching
  }

  /** His shot, level or with the rifle raised to the sky. */
  get attackName() {
    return this.pose(this.body.raised && this.has('raisedAttack') ? 'raisedAttack' : 'attack')
  }

  /** Going down to his knee, `time` seconds into it: the kneeling clip, or the rising one played backwards. */
  kneeling(time) {
    return this.has('kneel') ? { name: 'kneel', time } : { name: 'standUp', time: this.seconds('standUp') - time }
  }

  /** Rising from his knee, `time` seconds into it: the rising clip, or the kneeling one played backwards. */
  rising(time) {
    return this.has('standUp') ? { name: 'standUp', time } : { name: 'kneel', time: this.seconds('kneel') - time }
  }

  /** The clip and its time for what the body does now. */
  get animation() {
    const { body } = this
    if (body.dead) return this.fall
    // a hit shows only where it is drawn for the way he stands
    const hit = body.crouched ? 'crouchHit' : 'hit'
    // Keep the held/empty hand in sync with the grenade's release during a throw.
    const throwing = body.grenade && body.state === 'attack'
    if (!throwing && this.has(hit) && this.sinceHit < this.seconds(hit)) return { name: hit, time: this.sinceHit }
    if (body.state === 'special') return { name: 'special', time: body.stateTime }
    if (body.state === 'standUp') return this.rising(body.stateTime)
    if (body.state === 'kneel') return this.kneeling(body.stateTime)
    if (body.state === 'reload') return this.has('reload') ? { name: 'reload', time: body.stateTime } : { name: this.attackName, time: 0 }
    // a grenade's throw lasts as long as his attack; the grenade leaves his hand halfway
    if (body.grenade) return body.state === 'attack' ? { name: 'attack', time: body.stateTime } : this.movement
    const shotName = this.attackName
    if (!this.has(shotName)) return this.movement
    const shot = this.seconds(shotName)
    if (this.sinceShot < shot) return { name: shotName, time: this.sinceShot }
    const reloading = this.sinceShot - shot
    if (body.state === 'attack' && this.has('reload') && !body.raised && reloading < (body.kind.reloadTime ?? 0))
      return { name: 'reload', time: reloading }
    return this.movement
  }

  /** His fall, as he stood or crouched; standing where only the crouching one is drawn, he first goes down to it. */
  get fall() {
    const { body } = this
    const time = body.stateTime
    const standing = !body.kind.kneel || body.fellStanding
    if (!standing) return { name: this.has('crouchDead') ? 'crouchDead' : 'dead', time }
    if (this.has('dead')) return { name: 'dead', time }
    const lowering = this.risen * body.kind.kneel.rise
    return time < lowering ? this.kneeling(body.kind.kneel.rise - lowering + time) : { name: 'crouchDead', time: time - lowering }
  }

  /** Walking or running as far as he goes, or else aiming, level or with his rifle raised to the sky, or at ease. */
  get movement() {
    const { body } = this
    if (body.state === 'move' || this.movementSpeed > still) {
      const walks = this.has('walk') && (!this.has('run') || this.movementSpeed < runFrom)
      const name = walks && this.way < 0 && this.has('walkLeft') ? 'walkLeft' : this.pose(walks ? 'walk' : 'run')
      const { stride = this.art.stride } = this.sheetOf(name).art.clips[name]
      return { name, time: stride ? this.walked / stride * this.seconds(name) : this.elapsed }
    }
    if (['aim', 'attack'].includes(body.state) || body.aiming) {
      // raised, he holds the first frame of his raised shot, before its flash
      if (body.raised && this.has('raisedAttack')) return { name: this.pose('raisedAttack'), time: 0 }
      if (this.has('aim')) return { name: 'aim', time: body.stateTime }
      // with no aim drawn, he holds the first frame of his shot, before its flash
      if (this.has(this.attackName)) return { name: this.attackName, time: 0 }
    }
    return { name: this.pose('idle'), time: this.elapsed }
  }

  /** How tall the part of him that can be hit is: one drawn lower at ease than firing, `art.targetPixels`, is lower. */
  get targetHeight() {
    const { targetPixels, bounds: [, top, , bottom] } = this.art
    return targetPixels ? this.height * targetPixels[this.body.state === 'attack' ? 'attack' : 'idle'] / (bottom - top)
      : this.height
  }

  /** Whether his fall leaves him lying, as a figure with a fall drawn does. */
  get leavesBody() {
    return this.has('dead')
  }

  /** How many screen pixels each pixel of the atlas `part` takes: his body's box is as tall as his body. */
  scaleOf(part) {
    const [, top, , bottom] = part.bounds
    return this.height / (bottom - top)
  }

  /** How many screen pixels each pixel of his own atlas takes. */
  get scale() {
    return this.scaleOf(this.art)
  }

  /** Where the anchor of the atlas `part` goes on the screen: his body's box centred on him, its bottom on his feet. */
  anchorAt(part, way = this.way) {
    const { anchor, bounds: [left, , right, bottom] } = part
    const scale = this.scaleOf(part)
    return { x: this.x + way * (anchor.x - (left + right) / 2) * scale, y: this.y + this.height / 2 + (anchor.y - bottom) * scale }
  }

  render(ctx) {
    if (!this.shown) return
    const { animation, body, way } = this
    const sheet = this.sheetOf(animation.name)
    if (!sheet) return
    const shaken = body.alive && !animation.name.startsWith('hit') && this.sinceHit < flinch.seconds
    const shake = shaken ? Math.sin(Math.PI * this.sinceHit / flinch.seconds) * flinch.pixels : 0
    // a walk to the left drawn as such is not mirrored
    const flip = animation.name === 'walkLeft' ? 1 : way
    const { x, y } = this.anchorAt(sheet.art, flip)
    sheet.draw(ctx, { ...animation, x: x - way * shake, y, scaleX: this.scaleOf(sheet.art), flip })
  }
}
