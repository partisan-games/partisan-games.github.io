import { assets } from '/config.js'
import { ctx, viewport } from '/core/io/canvas2d.js'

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

/** Existing terrain and plant art baked once per viewport; each frame is one background blit and one rain path. */
export default class Scenery {
  constructor({ yard, actors }) {
    this.yard = yard
    this.actors = actors
    this.time = 0
    this.builds = 0
    this.children = ['textures/terrain/dirt.jpg', 'textures/terrain/meadow.jpg',
      'nature/drvece-odozgo/drvo-07.png', 'nature/zbun.png', 'nature/drvece-odozgo/drvo-06.png'].map(src => {
      const image = new Image()
      image.src = assets.images + src
      return { image }
    })
  }

  update(dt) {
    this.time += dt
  }

  bake(width, height) {
    const random = sceneryRandom(), pick = (low, high) => low + random() * (high - low)
    const scale = Math.min(1, 1200 / width)
    const canvas = document.createElement('canvas')
    canvas.width = Math.ceil(width * scale)
    canvas.height = Math.ceil(height * scale)
    const paint = canvas.getContext('2d')
    paint.scale(scale, scale)
    const [earth, grass, tree, tuft, broadTree] = this.children.map(child => child.image)
    // A late-summer meadow, interrupted by wet, trodden soil rather than a bare gravel field.
    paint.filter = 'saturate(.95) brightness(.72)'
    paint.fillStyle = paint.createPattern(grass, 'repeat')
    paint.fillRect(0, 0, width, height)
    paint.filter = 'saturate(.9) brightness(.65)'
    const mud = paint.createPattern(earth, 'repeat')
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
    paint.filter = 'none'
    paint.globalAlpha = 1
    paint.lineWidth = 1
    paint.lineCap = 'butt'
    // Cold, wet ground, with enough moonlit value for dark mines and the grenadier to remain legible.
    paint.fillStyle = 'rgba(20, 14, 7, .16)'
    paint.fillRect(0, 0, width, height)
    // Broad tonal shoulders and wooded edges imply the sides of a valley in the game's overhead projection.
    for (const x of [-width * .12, width * 1.13]) {
      const slope = paint.createRadialGradient(x, height * .28, 0, x, height * .28, width * .48)
      slope.addColorStop(0, 'rgba(15, 36, 18, .52)')
      slope.addColorStop(.55, 'rgba(25, 43, 20, .16)')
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
    for (let i = 0; i < 220; i++) {
      const x = pick(-50, width + 50), y = pick(85, height - 25)
      const border = x < 110 || x > this.yard.width - 80 || y > this.yard.height - 15
      const size = border ? pick(90, 165) : pick(22, 42)
      if (!clearOfActors(x, y, size * .55, this.actors)) continue
      const water = river[Math.max(0, Math.min(river.length - 1, Math.round((x + 40) / 20)))]
      if (water && Math.abs(y - water.y) < water.half + size * .65) continue
      paint.save()
      paint.globalCompositeOperation = 'multiply'
      paint.globalAlpha = border ? .8 : .6
      const image = border ? (random() < .6 ? tree : broadTree) : tuft
      paint.drawImage(image, x - size / 2, y - size * .6, size, size * image.height / image.width)
      paint.restore()
    }
    const top = paint.createLinearGradient(0, 0, 0, 145)
    top.addColorStop(0, 'rgba(10, 19, 28, .72)')
    top.addColorStop(1, 'rgba(10, 19, 28, 0)')
    paint.fillStyle = top
    paint.fillRect(0, 0, width, 145)
    this.cache = canvas
    this.size = [width, height]
    this.builds++
  }

  render() {
    const { width, height } = viewport
    if (!this.children.every(({ image }) => image.naturalWidth)) {
      ctx.fillStyle = '#37433e'
      ctx.fillRect(0, 0, width, height)
      return
    }
    if (!this.cache || this.size[0] !== width || this.size[1] !== height) this.bake(width, height)
    ctx.drawImage(this.cache, 0, 0, width, height)
    ctx.save()
    ctx.strokeStyle = 'rgba(178, 196, 206, .2)'
    ctx.lineWidth = 1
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
