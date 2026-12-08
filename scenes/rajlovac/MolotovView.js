import { AdditiveBlending, Group, NearestFilter, NearestMipmapLinearFilter, NormalBlending, Sprite, SpriteMaterial, SRGBColorSpace, TextureLoader, Vector3 } from 'three'
import { assets } from '/config.js'

const loader = new TextureLoader()

const bottlePicture = () => {
  const texture = loader.load(`${assets.images}game-ready/predmeti/molotov/lit.webp`)
  texture.colorSpace = SRGBColorSpace
  texture.magFilter = NearestFilter
  texture.minFilter = NearestMipmapLinearFilter
  return texture
}

const sprite = (map, color, blending = NormalBlending) => {
  const view = new Sprite(new SpriteMaterial({ map, color, blending, transparent: true, depthWrite: false, toneMapped: false }))
  view.visible = false
  return view
}

const look = { tumble: 1.5, fireball: 3, fire: .35, dust: 4.5, settle: 1.6 }

export default class MolotovView {
  constructor(grenade) {
    this.grenade = grenade
    this.mesh = new Group()
    this.bottle = sprite(bottlePicture(), 0xffffff)
    this.bottle.scale.set(.28, .28, 1)
    this.fireball = sprite(loader.load(`${assets.textures}particles/fireball.png`), 0xffa348, AdditiveBlending)
    this.dust = sprite(loader.load(`${assets.textures}particles/smoke.png`), 0x7c6a55)
    this.mesh.add(this.bottle, this.fireball, this.dust)
    this.burstAt = new Vector3()
    this.burstsSeen = grenade.bursts
    this.sinceBurst = Infinity
  }

  update(dt) {
    const { grenade } = this
    this.bottle.visible = grenade.state === 'flight'
    if (this.bottle.visible) {
      this.bottle.position.set(grenade.x, grenade.y, grenade.z)
      this.bottle.material.rotation = grenade.stateTime * look.tumble * Math.PI * 2
    }
    if (grenade.bursts > this.burstsSeen) {
      this.burstAt.set(grenade.x, grenade.y, grenade.z)
      this.sinceBurst = 0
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
