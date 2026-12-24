import { assets } from '/config.js'
import { ctx, viewport } from '/core/io/canvas2d.js'
import { assetVariant } from '/core/io/phoneAssets.js'
import imageAsset from '/core/io/imageAsset.js'
import filteredImage from '/core/io/filteredImage.js'
import ScreenPicture from '/core/io/ScreenPicture.js'

/** Scenery has its own random stream: rebuilding it must never change mine placement or combat. */
export function sceneryRandom(seed = 19410901) {
  let value = seed
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0
    return value / 4294967296
  }
}

/** Tall border growth never covers a mine, the initial player or the target. */
export const clearOfActors = (x, y, radius, actors) => actors.every(actor =>
  Math.hypot(x - actor.x, y - actor.y) > radius + actor.radius)

/** The whole upright silhouette, not just the root, must leave the player and mines visible. */
export const growthClearOfActors = ({ x, y, width, height }, actors) => actors.every(actor => {
  const nearestX = Math.max(x, Math.min(x + width, actor.x))
  const nearestY = Math.max(y, Math.min(y + height, actor.y))
  return Math.hypot(actor.x - nearestX, actor.y - nearestY) > actor.radius
})

/** A narrow, bending watercourse in the spare foreground, with visible land on both banks. */
export function riverCourse(width, height, yardHeight) {
  const extra = height - yardHeight
  if (extra < 24) return []
  const bend = Math.min(28, extra * .1), half = Math.min(32, extra * .18)
  const points = []
  for (let x = -40; x <= width + 40; x += 20) {
    const along = x / width
    points.push({ x, y: yardHeight + extra * .57 + bend * Math.sin(along * 7 + .7)
      + bend * .3 * Math.sin(along * 15), half: half * (.9 + .1 * Math.sin(along * 9)) })
  }
  return points
}

/** How tall the trees at the edges stand, from the lowest to the tallest, in pixels. */
const treeHeight = [180, 260]
const treePictures = ['hrast.webp', 'grab.webp']

/** Existing terrain and plant art baked once per viewport; each frame is one background blit and one rain path. */
export default class Scenery {
  constructor({ yard, actors, gameAssets }) {
    this.yard = yard
    this.actors = actors
    this.time = 0
    this.builds = 0
    this.picture = new ScreenPicture()
    this.children = ['zemlja.webp', 'trava.webp', 'hrast.webp', 'zbun-bocno.webp', 'grab.webp'].map(src => {
      const path = `${assets.images}background/krupanj-mirno/${src}`
      const variant = assetVariant(path, gameAssets,
        treePictures.includes(src) ? { height: treeHeight[1] * viewport.scale } : { width: gameAssets?.width / 3 })
      return { image: imageAsset(variant?.url ?? path, gameAssets), variant }
    })
  }

  update(dt) {
    this.time += dt
  }

  /** Draws the clearing on `screen`, in the world's pixels. */
  bake(screen, { width, height }) {
    const random = sceneryRandom(), pick = (low, high) => low + random() * (high - low)
    const scale = Math.min(1, 1200 / width)
    const canvas = document.createElement('canvas')
    canvas.width = Math.ceil(width * scale)
    canvas.height = Math.ceil(height * scale)
    const paint = canvas.getContext('2d')
    paint.scale(scale, scale)
    paint.imageSmoothingEnabled = false
    const [earth, grass, tree, tuft, broadTree] = this.children.map(child => child.image)
    // the small picture is filtered once: a filter on every patch painted with it held the page up for a second
    const pattern = (image, variant, filter) => {
      const fill = paint.createPattern(filteredImage(image, filter), 'repeat')
      if (variant) fill.setTransform(new DOMMatrix().scale(variant.sourceWidth / variant.width, variant.sourceHeight / variant.height))
      return fill
    }
    // A dry, pale late-summer meadow, so the grenadier's dark uniform stands out as it did on the old concrete (owner),
    // interrupted by wet, trodden soil.
    paint.fillStyle = pattern(grass, this.children[1].variant, 'sepia(.6) saturate(.9) brightness(1.2)')
    paint.fillRect(0, 0, width, height)
    // the soil dry as well, so its patches do not blotch the pale meadow
    const mud = pattern(earth, this.children[0].variant, 'sepia(.4) brightness(1.1)')
    for (let i = 0; i < 25; i++) {
      const x = pick(-100, width + 100), y = pick(-80, height + 80)
      const rx = pick(60, 185), ry = pick(25, 85), angle = pick(-.8, .8)
      paint.fillStyle = mud
      paint.globalAlpha = .15
      for (let ring = 5; ring > 0; ring--) {
        paint.beginPath()
        paint.ellipse(x, y, rx * ring / 5, ry * ring / 5, angle, 0, Math.PI * 2)
        paint.fill()
      }
    }
    // The compressed approach suggests trampled, waterlogged ground; it is not a guaranteed safe route.
    const [start, target] = this.actors
    paint.globalAlpha = .3
    paint.strokeStyle = mud
    paint.lineWidth = 50
    paint.lineCap = 'round'
    paint.beginPath()
    paint.moveTo(start.x, Math.min(height, start.y + 130))
    paint.bezierCurveTo(start.x + width * .25, start.y - 30,
      target.x - width * .3, target.y + 140, target.x, target.y + 25)
    paint.stroke()
    paint.globalAlpha = 1
    paint.lineWidth = 1
    paint.lineCap = 'butt'
    // Cold, wet ground, with enough moonlit value for dark mines and the grenadier to remain legible.
    paint.fillStyle = 'rgba(16, 27, 33, .07)'
    paint.fillRect(0, 0, width, height)
    // A side view across the clearing, with upright trees at its edges even though the sky is outside the frame.
    for (const x of [-width * .12, width * 1.13]) {
      const slope = paint.createRadialGradient(x, height * .28, 0, x, height * .28, width * .48)
      slope.addColorStop(0, 'rgba(15, 36, 18, .22)')
      slope.addColorStop(.55, 'rgba(25, 43, 20, .07)')
      slope.addColorStop(1, 'rgba(25, 43, 20, 0)')
      paint.fillStyle = slope
      paint.fillRect(0, 0, width, height)
    }
    for (let i = 0; i < 24; i++) {
      const x = pick(20, width - 20), y = pick(70, height - 20), rx = pick(18, 68), ry = pick(3, 11)
      if (!clearOfActors(x, y, rx, this.actors)) continue
      paint.fillStyle = 'rgba(145, 157, 163, .17)'
      paint.beginPath()
      paint.ellipse(x, y, rx, ry, -.13, 0, Math.PI * 2)
      paint.fill()
      paint.strokeStyle = 'rgba(183, 198, 204, .2)'
      paint.beginPath()
      paint.moveTo(x - rx * .6, y)
      paint.lineTo(x + rx * .5, y - 1)
      paint.stroke()
    }
    const river = riverCourse(width, height, this.yard.height)
    if (river.length) {
      paint.beginPath()
      paint.moveTo(river[0].x, river[0].y - river[0].half)
      for (const { x, y, half } of river) paint.lineTo(x, y - half)
      for (const { x, y, half } of [...river].reverse()) paint.lineTo(x, y + half)
      paint.closePath()
      paint.strokeStyle = '#46452d'
      paint.lineWidth = 12
      paint.stroke()
      paint.fillStyle = '#34493e'
      paint.fill()
      paint.save()
      paint.clip()
      paint.strokeStyle = 'rgba(157, 182, 172, .2)'
      paint.lineWidth = 1
      for (let i = 0; i < 75; i++) {
        const at = river[Math.floor(pick(0, river.length))]
        const { x } = at, y = at.y + pick(-at.half, at.half)
        paint.beginPath()
        paint.moveTo(x, y)
        paint.lineTo(x + pick(10, 40), y - 2)
        paint.stroke()
      }
      paint.restore()
    }
    this.growth = []
    const trees = Math.min(32, Math.ceil(height / 110) * 2)
    for (let i = 0; i < trees + 30; i++) {
      const border = i < trees
      const x = border ? (i % 2 ? pick(width - 30, width + 25) : pick(-25, 30)) : pick(30, width - 30)
      const y = pick(85, height - 18)
      const image = border ? (random() < .6 ? tree : broadTree) : tuft
      const drawHeight = border ? pick(...treeHeight) : pick(14, 28)
      const drawWidth = drawHeight * image.naturalWidth / image.naturalHeight
      const placement = { x: x - drawWidth / 2, y: y - drawHeight * .955, width: drawWidth, height: drawHeight }
      if (!growthClearOfActors(placement, this.actors)) continue
      const water = river[Math.max(0, Math.min(river.length - 1, Math.round((x + 40) / 20)))]
      if (water && placement.y < water.y + water.half && placement.y + placement.height > water.y - water.half) continue
      this.growth.push(placement)
      paint.drawImage(image, placement.x, placement.y, placement.width, placement.height)
    }
    const top = paint.createLinearGradient(0, 0, 0, 145)
    top.addColorStop(0, 'rgba(10, 19, 28, .48)')
    top.addColorStop(1, 'rgba(10, 19, 28, 0)')
    paint.fillStyle = top
    paint.fillRect(0, 0, width, 145)
    screen.drawImage(canvas, 0, 0, width, height)
    this.builds++
  }

  render() {
    const { width, height } = viewport
    if (!this.children.every(({ image }) => image.naturalWidth)) {
      ctx.fillStyle = '#37433e'
      ctx.fillRect(0, 0, width, height)
      return
    }
    this.picture.draw(ctx, screen => this.bake(screen, viewport))
    ctx.save()
    // light enough to be seen over the pale meadow (owner)
    ctx.strokeStyle = 'rgba(214, 230, 240, .55)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    for (let i = 0; i < 70; i++) {
      const x = ((i * 277 - this.time * 65) % width + width) % width
      const y = (i * 163 + this.time * 510) % height
      ctx.moveTo(x, y)
      ctx.lineTo(x - 7, y + 18)
    }
    ctx.stroke()
    ctx.restore()
  }
}
