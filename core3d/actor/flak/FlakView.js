import { Box3, MathUtils, Vector3 } from 'three'
import { assets } from '/config.js'
import { loadedModel } from '/core3d/assets/models.js'

/**
 * How far above his seat and behind its middle the gunner has his eyes, in metres: there the cross of the sight is
 * in the middle of his view, where the rounds go, measured on the picture of the model.
 */
const sighting = { up: 1.005, back: .15 }
/** The barrels smoke from `heat` on, and thickest when too hot, each puff rising for `seconds`. */
const smoking = { heat: .5, seconds: 1 }

/** Where the gunner of the Flakvierling `model` has his eyes, in its own metres: behind its ring sight. */
export function gunnerEye(model) {
  const seat = new Box3()
  model.updateMatrixWorld(true)
  model.traverse(part => {
    if (part.isMesh && /seat/i.test(part.material.name)) seat.union(new Box3().setFromObject(part, true))
  })
  const middle = seat.getCenter(new Vector3())
  return new Vector3(middle.x, seat.max.y + sighting.up, middle.z - sighting.back)
}

/** The middle of the muzzles of the Flakvierling `model`, in its own metres: the parts that reach farthest along +z. */
function muzzlesOf(model) {
  const whole = new Box3().setFromObject(model, true)
  const muzzles = new Box3()
  model.traverse(part => {
    if (!part.isMesh) return
    const box = new Box3().setFromObject(part, true)
    if (box.max.z > whole.max.z - .05) muzzles.union(box)
  })
  return new Vector3(muzzles.getCenter(new Vector3()).x, muzzles.getCenter(new Vector3()).y, whole.max.z)
}

/**
 * The picture of the Flakvierling from its gunner's seat (owner: a picture, not a model, so its ring sight is always
 * whole and where the rounds go), drawn from the model at a screen `height` of pixels with the view's `fov` in
 * degrees; `middle` is the screen's middle in it, where the cross of its ring sight is. Its across line is drawn as
 * thin as the upright one, which the model draws thinner (owner).
 */
export const flakPicture = { src: `${assets.images}ui/flakvierling-sight.webp`, height: 1080, middle: { x: 738, y: 269 }, fov: 60 }
const slope = Math.tan(MathUtils.degToRad(flakPicture.fov / 2))

const style = 'position: absolute; left: 0; top: 0; pointer-events: none; display: block;'

/**
 * The Flakvierling seen from its gunner's seat, a picture over the world as big as the screen is high: its four
 * barrels ahead of him, still as his look turns them with him, the mount shaking a little at each round, and smoke
 * rising from the muzzles as the `firearm`'s barrels grow hot. `muzzle` is where its rounds leave, as a camera at the
 * gunner's eyes sees it: x to the right, y up and -z ahead.
 */
export default class FlakView {
  constructor(player, description, firearm) {
    Object.assign(this, { player, firearm })
    this.shots = player.shotsFired
    this.kick = 0
    this.puffs = []
    const model = loadedModel(description).clone(true)
    const eye = gunnerEye(model)
    // its barrels lie along +z, and the view looks along -z
    this.muzzle = muzzlesOf(model).sub(eye).applyAxisAngle(new Vector3(0, 1, 0), Math.PI)
    this.picture = new Image()
    this.picture.src = flakPicture.src
    this.canvas = document.createElement('canvas')
    this.canvas.style.cssText = style
    document.body.appendChild(this.canvas)
  }

  update(dt) {
    const fired = this.player.shotsFired > this.shots
    this.shots = this.player.shotsFired
    this.kick = fired ? 1 : Math.max(0, this.kick - 14 * dt)
    const haze = MathUtils.smoothstep(this.firearm.heat, smoking.heat, 1)
    if (haze > 0 && Math.random() < dt * 16) this.puffs.push({ age: 0, x: (Math.random() - .5) * .02 })
    for (const puff of this.puffs) puff.age += dt
    this.puffs = this.puffs.filter(({ age }) => age < smoking.seconds)
    this.draw(haze)
  }

  draw(haze) {
    const { canvas, picture } = this
    const width = window.innerWidth, height = window.innerHeight
    if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height })
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, width, height)
    if (!this.player.alive || !picture.complete || !picture.naturalWidth) return
    // the rounds shake the whole mount, the gunner with it
    const scale = height / flakPicture.height, shake = 2.5 * this.kick * scale
    const x = width / 2 - flakPicture.middle.x * scale + (Math.random() - .5) * shake
    const y = height / 2 - flakPicture.middle.y * scale + (Math.random() - .5) * shake + 8 * this.kick * scale
    ctx.drawImage(picture, x, y, picture.naturalWidth * scale, picture.naturalHeight * scale)
    if (!this.puffs.length) return
    const { x: mx, y: my, z: mz } = this.muzzle
    const pixels = height / 2 / slope
    const sx = width / 2 + mx / -mz * pixels, sy = height / 2 - my / -mz * pixels
    for (const { age, x: drift } of this.puffs) {
      const share = age / smoking.seconds
      ctx.fillStyle = `rgba(200, 200, 200, ${haze * .35 * (1 - share)})`
      ctx.beginPath()
      ctx.arc(sx + drift * pixels, sy - share * .25 * pixels / -mz, (.02 + share * .06) * pixels / -mz, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  end() {
    this.canvas.remove()
  }
}
