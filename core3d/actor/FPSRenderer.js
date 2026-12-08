import { iconImages } from '/core/io/icons.js'
import imageReady from '/core/io/imageReady.js'
import { assets } from '/config.js'

const targetSrc = `${assets.images}${iconImages.sight}`
// The front sight in the 576 × 280 held-rifle drawing, as fractions of its frame.
const rifleSight = { x: 274 / 576, y: 16 / 280 }
const rifleReceiver = { x: 430 / 576, y: 192 / 280 }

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
  constructor({ weaponSrc = '/assets/images/ui/savo.png' } = {}) {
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
    if (img.complete && img.naturalWidth) this[drawMethod](elapsedTime)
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
    const sightX = img.width * rifleSight.x, sightY = img.height * rifleSight.y
    const axisX = img.width * (rifleReceiver.x - rifleSight.x)
    const axisY = img.height * (rifleReceiver.y - rifleSight.y)
    // Leave the crosshair clear even during sway; geometric aim is the starting position.
    const clearance = (this.targetImg.height || 48) / 2 + 16
    const scale = (height / 2 - clearance + 10) / img.height
    const below = clearance + sightY * scale
    const shaking = this.moving ? 6 : 1
    // Bring the front sight a quarter closer to the screen's centre for visual balance.
    const sideways = below * axisX / axisY * .75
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
