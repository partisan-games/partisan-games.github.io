import { assets } from '/config.js'

export const damageDecals = { src: 'game-ready/efekti/aircraft-top-damage.webp', size: 256, gutter: 4 }
let decals
const pictures = new WeakMap()

/** Paint once per health stage, clipped to the original alpha; share the small decal sheet between aircraft. */
export default function aircraftDamage(image, level) {
  if (!level || !image.complete || !image.naturalWidth) return image
  if (!decals) {
    decals = new Image()
    decals.src = assets.images + damageDecals.src
  }
  if (!decals.complete || !decals.naturalWidth) return image
  if (pictures.get(image)?.src !== image.src) pictures.set(image, { src: image.src, stages: new Map() })
  const cached = pictures.get(image).stages
  if (!cached.has(level)) {
    const canvas = document.createElement('canvas')
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    const ctx = canvas.getContext('2d')
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(image, 0, 0)
    ctx.globalCompositeOperation = 'source-atop'
    const { size, gutter } = damageDecals
    // Earlier holes remain in every later stage, even if the artist's new marks shift slightly.
    for (let i = 0; i < level; i++)
      ctx.drawImage(decals, gutter + i * (size + 2 * gutter), gutter, size, size, 0, 0, canvas.width, canvas.height)
    cached.set(level, canvas)
  }
  return cached.get(level)
}
