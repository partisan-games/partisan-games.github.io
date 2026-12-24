import * as THREE from 'three'
import { assets } from '/config.js'
import Sound from '/core/io/audio/SoundSource.js'
import { loadedModel } from '/core3d/assets/models.js'

/**
 * The grenades of `grenades`: the M24 stick grenade, 0.365 m long, the spoon grenade, 0.11 m tall, and the bottle of a
 * Molotov cocktail, 0.28 m tall.
 */
export const grenadeModels = {
  stick: { file: 'weapon/stick-grenade/model.glb', size: .365, shouldCenter: true },
  spoon: { file: 'weapon/kasikara.fbx', size: .11, shouldCenter: true },
  molotov: { file: 'weapon/molotov/model.glb', size: .28, shouldCenter: true },
}

/**
 * How it tumbles in flight, in turns a second, and its burst: a fireball `fireball` metres across at its widest, gone
 * after `fire` seconds, and dust that rises to `dust` metres across and settles after `settle` seconds.
 */
const look = { tumble: 1.5, fireball: 3, fire: .35, dust: 4.5, settle: 1.6 }
const textureLoader = new THREE.TextureLoader()

function effect(map, color, blending = THREE.NormalBlending) {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, blending, transparent: true, depthWrite: false, toneMapped: false }))
  sprite.visible = false
  return sprite
}

/**
 * How a hand grenade looks and sounds in 3D: its `model`, one of `grenadeModels`, which a game loads first, tumbling end
 * over end while it flies, bounces and slides, then its fireball, dust and bang where it bursts. It only reads the body.
 */
export default class GrenadeModel {
  constructor(grenade, { model = grenadeModels.stick } = {}) {
    this.grenade = grenade
    this.mesh = new THREE.Group()
    // a group moves and turns it, so the model keeps the turn, centre and scale it was loaded with
    this.shell = new THREE.Group().add(loadedModel(model).clone())
    this.shell.visible = false
    const fire = textureLoader.load(`${assets.textures}particles/fireball.webp`)
    const smoke = textureLoader.load(`${assets.textures}particles/smoke.webp`)
    this.fireball = effect(fire, 0xffa348, THREE.AdditiveBlending)
    this.dust = effect(smoke, 0x7c6a55)
    this.mesh.add(this.shell, this.fireball, this.dust)
    this.burstAt = new THREE.Vector3()
    this.burstSound = new Sound('explosion.mp3', { profile: 'explosion', spatial: { getPosition: () => this.burstAt } })
    this.sounds = [this.burstSound]
    this.burstsSeen = grenade.bursts
    this.sinceBurst = Infinity
  }

  update(dt) {
    const { grenade, shell } = this
    shell.visible = grenade.state === 'flight'
    if (shell.visible) {
      shell.position.set(grenade.x, grenade.y, grenade.z)
      // it turns end over end about the axis across its flight
      const { velocity } = grenade.path
      shell.rotation.set(grenade.stateTime * look.tumble * Math.PI * 2, Math.atan2(velocity.x, velocity.z), 0, 'YXZ')
    }
    if (grenade.bursts > this.burstsSeen) {
      this.burstAt.set(grenade.x, grenade.y, grenade.z)
      this.sinceBurst = 0
      this.burstSound.play()
    } else this.sinceBurst += dt
    this.burstsSeen = grenade.bursts
    this.showBurst()
  }

  showBurst() {
    const { fireball, dust, sinceBurst: age, burstAt } = this
    fireball.visible = age < look.fire
    if (fireball.visible) {
      const progress = age / look.fire
      fireball.position.copy(burstAt)
      fireball.position.y += look.fireball * progress / 3
      fireball.scale.setScalar(look.fireball * (.4 + .6 * progress))
      fireball.material.opacity = 1 - progress ** 2
    }
    dust.visible = age < look.settle
    if (dust.visible) {
      const progress = age / look.settle
      dust.position.copy(burstAt)
      dust.position.y += look.dust * progress / 2
      dust.scale.setScalar(look.dust * (.3 + .7 * progress))
      dust.material.opacity = .7 * (1 - progress)
    }
  }
}
