import * as THREE from 'three'
import { assets } from '/config.js'
import Sound from '/core/io/audio/SoundSource.js'
import { audioPoint } from '/core/io/audio/audio3d.js'
import { shootDecals } from '/core3d/decals.js'
import ShellTracer from '/core3d/actor/ShellTracer.js'
import BarrelFlash from '/core3d/actor/BarrelFlash.js'
import { gunSounds } from '/core/actor/gunSounds.js'

const shotLook = { shellReveal: .024, muzzleSmoke: .58, fireball: .28, impactSmoke: 1.1 }
const textureLoader = new THREE.TextureLoader()

function sprite(map, color, blending = THREE.NormalBlending) {
  const effect = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, blending, transparent: true, depthWrite: false, toneMapped: false }))
  effect.visible = false
  return effect
}

function show(sprite, origin, size, opacity) {
  sprite.position.copy(origin)
  sprite.scale.setScalar(size)
  sprite.material.opacity = opacity
  sprite.visible = true
}

/** A brief muzzle flash, a gun's as every big barrel has, its shell in flight, then a fireball and rising dust at the impact. */
export default class TankGunModel {
  constructor(gun) {
    this.gun = gun
    this.mesh = new THREE.Group()
    this.shotSound = new Sound(gunSounds.cannon.shot, { profile: 'cannon', spatial: audioPoint(gun.tank) })
    this.sounds = [this.shotSound]

    const fire = textureLoader.load(`${assets.textures}particles/fireball.webp`)
    const smoke = textureLoader.load(`${assets.textures}particles/smoke.webp`)
    this.flash = new BarrelFlash()
    this.smoke = sprite(smoke, 0xa29a89)
    this.fireball = sprite(fire, 0xffa348, THREE.AdditiveBlending)
    this.dust = [sprite(smoke, 0x61564b), sprite(smoke, 0xa38c70), sprite(smoke, 0x7c6a55)]

    this.tracer = new ShellTracer()
    this.mesh.add(this.tracer.mesh, this.flash.mesh, this.smoke, this.fireball, ...this.dust)
    this.seen = { shot: gun.lastShot, blasts: gun.blasts }
    this.impactAge = Infinity
  }

  announceImpact() {
    const { lastBlast: at, lastScar: scar } = this.gun
    this.impactAge = 0
    this.audioScene?.emit('explosion.mp3', { profile: 'explosion', spatial: { position: at.clone() } })
    if (scar && this.mesh.parent) shootDecals(scar, { scene: this.mesh.parent, size: [1.2, 1.8] })
  }

  showShot({ from, way, age }) {
    const { smoke, tracer } = this
    smoke.visible = age < shotLook.muzzleSmoke
    if (smoke.visible) {
      const progress = age / shotLook.muzzleSmoke
      show(smoke, from, .36 + progress * 1.15, .48 * (1 - progress))
      smoke.position.addScaledVector(way, .25 + progress * .75)
      smoke.position.y += progress * .55
    }
    tracer.update(this.gun.shell)
    // out of the flash first
    tracer.mesh.visible &&= age >= shotLook.shellReveal
  }

  showImpact() {
    const { lastBlast: at } = this.gun
    const { fireball, impactAge, dust } = this
    fireball.visible = impactAge < shotLook.fireball
    if (fireball.visible) {
      const progress = impactAge / shotLook.fireball
      show(fireball, at, 1.45 + progress * 3.4, (1 - progress) ** 1.5)
      fireball.position.y += .28 + progress * .75
    }
    for (const [i, cloud] of dust.entries()) {
      const age = impactAge - i * .04
      cloud.visible = age >= 0 && age < shotLook.impactSmoke
      if (!cloud.visible) continue
      const progress = age / shotLook.impactSmoke
      const spread = .25 + progress * 1.3
      show(cloud, at, .9 + progress * 3.1, (.5 + i * .09) * (1 - progress) * Math.min(1, .25 + progress * 12))
      cloud.position.x += (i - 1) * spread
      cloud.position.z += (i - 1) * spread * .5
      cloud.position.y += .24 + progress * (1.3 + i * .4)
    }
  }

  update(dt = 0) {
    const { gun, seen } = this
    if (gun.lastShot !== seen.shot) {
      seen.shot = gun.lastShot
      this.shotSound.play()
      if (gun.lastShot) this.flash.fire(gun.lastShot.from, gun.lastShot.way)
    }
    this.flash.update(dt)
    if (gun.lastShot) this.showShot(gun.lastShot)
    this.impactAge += dt
    if (gun.blasts !== seen.blasts) {
      seen.blasts = gun.blasts
      this.announceImpact()
    }
    this.showImpact()
  }

  end() {
    this.tracer.end()
  }
}
