import BulletSprite from '/core/actor/projectiles/BulletSprite.js'
import Sound from '/core/io/audio/SoundSource.js'

/** The bang of a plane's guns at each round its body fires and the views of its bullets, for the plane's `sprite`. */
export default class AircraftGun {
  constructor(sprite) {
    this.sprite = sprite
    this.sound = new Sound('aircraft-gun.mp3', { profile: 'rifle', spatial: { getPosition: () => sprite.position } })
    sprite.sounds.push(this.sound)
    this.shotsSeen = sprite.body.shotsFired
  }

  update() {
    const { sprite } = this, { body } = sprite
    if (body.shotsFired > this.shotsSeen) this.sound.play()
    this.shotsSeen = body.shotsFired
    sprite.syncViews(body.bullets.projectiles, bullet => new BulletSprite(bullet, sprite.projection))
  }
}
