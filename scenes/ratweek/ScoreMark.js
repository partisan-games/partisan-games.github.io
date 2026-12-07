import * as THREE from 'three'

/**
 * How the points of a destroyed object show above it: `height` a share of the view, so a phone screen reads them as
 * well as a large one, rising `rise` metres a second and fading out in `life` seconds; gained in `gain`, lost in `loss`.
 */
const look = { height: .07, rise: 6, life: 1, gain: '#ffd84a', loss: '#ff4433', outline: '#1a1a1a' }
const label = { width: 256, height: 128, font: 'bold 96px sans-serif', outline: 12 }

function labelTexture(text, color) {
  const canvas = document.createElement('canvas')
  Object.assign(canvas, { width: label.width, height: label.height })
  const context = canvas.getContext('2d')
  Object.assign(context, { font: label.font, textAlign: 'center', textBaseline: 'middle', lineJoin: 'round',
    lineWidth: label.outline, strokeStyle: look.outline, fillStyle: color })
  context.strokeText(text, label.width / 2, label.height / 2)
  context.fillText(text, label.width / 2, label.height / 2)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

/** "+N" or a red "−N" that rises from `at` and fades out; it is `done` once faded. */
export default class ScoreMark {
  constructor(points, at) {
    const text = points < 0 ? `−${-points}` : `+${points}`
    const material = new THREE.SpriteMaterial({ map: labelTexture(text, points < 0 ? look.loss : look.gain),
      transparent: true, depthTest: false, sizeAttenuation: false, fog: false })
    this.mesh = new THREE.Sprite(material)
    this.mesh.scale.set(look.height * label.width / label.height, look.height, 1)
    this.mesh.position.copy(at)
    this.mesh.renderOrder = 1
    this.age = 0
  }

  get done() {
    return this.age >= look.life
  }

  update(dt) {
    this.age += dt
    this.mesh.position.y += look.rise * dt
    this.mesh.material.opacity = Math.max(0, 1 - this.age / look.life)
  }

  end() {
    this.mesh.material.map.dispose()
    this.mesh.material.dispose()
  }
}
