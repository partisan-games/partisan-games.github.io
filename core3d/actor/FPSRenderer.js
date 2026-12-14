import { iconImages } from '/core/io/icons.js'
import imageReady from '/core/io/imageReady.js'
import { assets } from '/config.js'
import male from '/assets/images/sources/weapons/rajlovac-fps/generation.json' with { type: 'json' }
import female from '/assets/images/sources/weapons/rajlovac-fps/partizanka-generation.json' with { type: 'json' }

const targetSrc = `${assets.images}${iconImages.sight}`
const rajlovac = 'game-ready/rajlovac-fps/'

/** The pictures of the weapon held in first person, of a partisan and of a partisan woman. */
export const heldWeapons = {
  male: { rifle: 'ui/savo.png', ...Object.fromEntries(Object.keys(male.anchors).map(gun => [gun, `${rajlovac}${gun}.webp`])) },
  female: Object.fromEntries(Object.keys(female.anchors).map(gun => [gun, `${rajlovac}partizanka-${gun}.webp`])),
}

/**
 * The front sight and a point on the receiver's axis of each picture, as fractions of its frame, as they were measured
 * when it was drawn; the rifle's of the original drawing.
 */
const anchors = new Map([
  [heldWeapons.male.rifle, { frontSight: [274, 16], receiverAxis: [430, 192] }, [576, 280]],
  ...Object.entries(male.anchors).map(([gun, points]) => [heldWeapons.male[gun], points, male.canvas]),
  ...Object.entries(female.anchors).map(([gun, points]) => [heldWeapons.female[gun], points, female.canvas]),
].map(([picture, { frontSight, receiverAxis }, [width, height]]) => [`${assets.images}${picture}`, {
  sight: { x: frontSight[0] / width, y: frontSight[1] / height },
  receiver: { x: receiverAxis[0] / width, y: receiverAxis[1] / height },
}]))
const rifle = `${assets.images}${heldWeapons.male.rifle}`

const style = `
  background-color: transparent;
  position: absolute;
  left: 0;
  top: 0;
  pointer-events: none;
  display: block;
`

let time = 0

export default class FPSRenderer extends HTMLCanvasElement {
  constructor({ weaponSrc = rifle } = {}) {
    super()
    this.width = window.innerWidth
    this.height = window.innerHeight
    this.style = style
    document.body.appendChild(this)

    this.weaponSrc = weaponSrc
    this.weaponImg = new Image()
    this.targetImg = new Image()
    this.showTarget = true
  }

  connectedCallback() {
    window.addEventListener('resize', this.handleResize)
  }

  disconnectedCallback() {
    window.removeEventListener('resize', this.handleResize)
  }

  handleResize = () => {
    this.width = window.innerWidth
    this.height = window.innerHeight
  }

  get ctx() {
    return this.getContext('2d')
  }

  clear() {
    this.ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
  }

  drawPain() {
    this.ctx.fillStyle = 'rgba(255, 0, 0, 0.4)'
    this.ctx.fillRect(0, 0, window.innerWidth, window.innerHeight)
  }

  /** A thin bar under the crosshair, full as far as `share`, white as the gun readies to fire again, or in `color`. */
  drawCharge(share, color = 'rgba(255, 255, 255, 0.9)') {
    const { ctx } = this
    const width = 48, x = (window.innerWidth - width) / 2, y = window.innerHeight / 2 + 24
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
    ctx.fillRect(x, y, width, 5)
    ctx.fillStyle = color
    ctx.fillRect(x, y, width * share, 5)
  }

  /** A red arc round the crosshair the way a hit came from, at `angle` on the screen, as bright as its `strength`. */
  drawHitFrom(angle, strength) {
    const { ctx } = this
    const radius = Math.min(window.innerWidth, window.innerHeight) * .3
    ctx.strokeStyle = `rgba(220, 0, 0, ${.9 * strength})`
    ctx.lineWidth = 12
    ctx.beginPath()
    ctx.arc(window.innerWidth / 2, window.innerHeight / 2, radius, angle - .35, angle + .35)
    ctx.stroke()
  }

  drawWeapon(elapsedTime) {
    this.handleLoad(this.weaponImg, this.weaponSrc, 'drawWeaponOnLoad', elapsedTime)
  }

  drawTarget() {
    if (!this.showTarget) return
    this.handleLoad(this.targetImg, targetSrc, 'drawTargetOnLoad')
  }

  handleLoad(img, src, drawMethod, elapsedTime) {
    // another picture asked for is loaded anew, not the last one drawn again
    if (img.src?.endsWith(src) && img.complete && img.naturalWidth) this[drawMethod](elapsedTime)
    else {
      img.onload = () => this[drawMethod](elapsedTime)
      img.src = src
    }
  }

  imagesLoaded() {
    const pictures = this.weaponSrc ? [[this.weaponImg, this.weaponSrc]] : []
    pictures.push([this.targetImg, targetSrc])
    return Promise.all(pictures.map(([image, src]) => {
      image.src = src
      return imageReady(image)
    }))
  }

  drawWeaponOnLoad(elapsedTime = 1) {
    const { weaponImg: img, ctx, width, height } = this
    const { sight, receiver } = anchors.get(this.weaponSrc) ?? anchors.get(rifle)
    const sightX = img.width * sight.x, sightY = img.height * sight.y
    const axisX = img.width * (receiver.x - sight.x)
    const axisY = img.height * (receiver.y - sight.y)
    // Leave the crosshair clear even during sway; geometric aim is the starting position.
    const clearance = (this.targetImg.height || 48) / 2 + 16
    const scale = (height / 2 - clearance + 10) / img.height
    const below = clearance + sightY * scale
    const shaking = this.moving ? 6 : 1
    // Bring the front sight a quarter closer to the screen's centre for visual balance, the barrel still aimed within
    // the crosshair, as a steep one on a tall screen would not be.
    const aimed = below * axisX / axisY
    const sideways = aimed - Math.sign(aimed) * Math.min(Math.abs(aimed) / 4, (this.targetImg.width || 48) / 2)
    const x = width / 2 + sideways - sightX * scale + Math.cos(elapsedTime * 2) * shaking
    const y = height / 2 + clearance + Math.sin(elapsedTime * 4) * shaking
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(img, x, y, img.width * scale, img.height * scale)
  }

  /** The crosshair stays still in the middle of the screen, where the shots go. */
  drawTargetOnLoad() {
    if (!this.showTarget) return
    const { targetImg: img } = this
    this.ctx.drawImage(img, (window.innerWidth - img.width) / 2, (window.innerHeight - img.height) / 2)
  }

  render(elapsedTime = time += .016) {
    this.clear()
    if (this.weaponSrc) this.drawWeapon(elapsedTime)
    this.drawTarget()
  }
}

customElements.define('my-first-person', FPSRenderer, { extends: 'canvas' })
