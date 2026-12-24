import GameObject2D from '/core/actor/sprites/GameObject2D.js'
import { ctx, viewport } from '/core/io/canvas2d.js'
import imageReady from '/core/io/imageReady.js'

export const stages = ['lika', 'senj', 'rijeka', 'trst'].map(id => ({ id }))

const TILE_WIDTH = 512
const CLOUD_SPACING = 1300
const CLOUDS = [
  { x: 90, height: .28, scale: .7, alpha: .48, shape: 0 },
  { x: 410, height: .36, scale: 1, alpha: .65, shape: 1 },
  { x: 760, height: .23, scale: .8, alpha: .5, shape: 1 },
  { x: 1080, height: .32, scale: 1.1, alpha: .6, shape: 0 },
]
const CLOUD_COLORS = ['#b5c5c5', '#c9d4cf', '#dce2d7']
// Broad stepped clusters, with a flat shaded underside rather than spherical lobes.
const CLOUD_SHAPES = [
  [
    [[0, 32], [24, 26], [52, 26], [52, 20], [88, 20], [88, 14], [138, 14], [138, 20], [178, 20], [178, 26], [224, 26], [224, 30], [260, 34], [236, 38], [182, 40], [78, 40], [30, 36]],
    [[16, 28], [54, 24], [74, 24], [74, 16], [100, 16], [100, 8], [144, 8], [144, 12], [166, 12], [166, 20], [204, 20], [204, 24], [240, 30], [182, 32], [82, 30]],
    [[76, 18], [100, 18], [100, 10], [140, 10], [140, 14], [160, 14], [160, 20], [196, 24], [142, 24], [112, 20]],
  ],
  [
    [[0, 34], [36, 28], [68, 28], [68, 24], [124, 24], [124, 20], [172, 20], [172, 26], [214, 26], [214, 30], [260, 34], [238, 38], [164, 40], [54, 38]],
    [[22, 28], [60, 24], [86, 24], [86, 18], [132, 18], [132, 10], [166, 10], [166, 16], [190, 16], [190, 24], [224, 28], [196, 32], [112, 30]],
    [[92, 20], [134, 20], [134, 12], [162, 12], [162, 18], [186, 18], [186, 24], [152, 24]],
  ],
]
const VILLAGE_DEPTHS = [
  { speed: .32, setback: 66, scale: .6, alpha: .65, trees: [50, 300], houses: [] },
  { speed: .45, setback: 40, scale: .8, alpha: .78, trees: [1200], houses: [] },
  { speed: .6, setback: 15, scale: 1, alpha: .88, trees: [100], houses: [[0, 500], [1, 700], [2, 930]] },
]

// Scenic interpretations of the route, using the same houses and trees; road and combat stay in place.
const LANDSCAPES = {
  lika: {
    sky: ['#9aafb9', '#cbd3ca', '#dedcc8'],
    ridges: [[150, 42, '#8d9f9b'], [95, 27, '#718778'], [64, 10, '#87946d']],
    field: '#7c885b', verge: '#596e43', village: VILLAGE_DEPTHS,
  },
  senj: {
    sky: ['#92b2c5', '#cbdedb', '#e0e1cd'],
    ridges: [[128, 22, '#9baeb3'], [100, 16, '#95a5a3']],
    sea: ['#8fb5bd', '#5f919f'], field: '#969d7a', verge: '#6b7e60',
    village: [
      { speed: .32, setback: 30, scale: .75, alpha: .74, trees: [], houses: [[0, 130], [1, 440]] },
      { speed: .6, setback: 15, scale: 1, alpha: .88, trees: [1250], houses: [[0, 260], [2, 590], [1, 890]] },
    ],
  },
  rijeka: {
    sky: ['#98adb6', '#c9d1cc', '#dcdccf'],
    ridges: [[135, 33, '#91a2a4'], [94, 19, '#82948d']],
    sea: ['#92aaad', '#6d9498'], field: '#969a80', verge: '#6b7865',
    village: [
      { speed: .32, setback: 32, scale: .8, alpha: .7, trees: [], houses: [[1, 100], [0, 300], [1, 520], [0, 780]] },
      { speed: .6, setback: 14, scale: 1.15, alpha: .9, trees: [1420], houses: [[0, 50], [1, 260], [0, 510], [2, 780], [1, 1060], [0, 1260]] },
    ],
  },
  trst: {
    sky: ['#9db7c1', '#d1d9d0', '#e4dfc8'],
    ridges: [[133, 27, '#98a9a5'], [88, 17, '#7f9487'], [60, 7, '#8d9b7a']],
    field: '#8f9877', verge: '#64795a',
    village: [
      { speed: .3, setback: 45, scale: .8, alpha: .7, trees: [1460], houses: [[1, 80], [0, 320], [2, 570], [1, 830], [0, 1090]] },
      { speed: .6, setback: 14, scale: 1.15, alpha: .9, trees: [], houses: [[0, 110], [1, 330], [0, 610], [1, 860], [0, 1120], [1, 1370]] },
    ],
  },
}

/** Decorative scenery has no collision targets or simulation of its own. */
export default class Route extends GameObject2D {
  constructor({ groundY, distance, length, gameAssets, raster }) {
    super(null)
    this.groundY = groundY
    this.distance = distance
    this.stageLength = length / stages.length
    this.roadHeight = Math.min(140, Math.max(64, viewport.height * .16))
    this.forest = new GameObject2D('game-ready/scenery/shumarak.webp', { width: 250, visible: false, gameAssets })
    this.buildings = [
      new GameObject2D('game-ready/scenery/do-trsta/kuca-07.webp', { width: 72, visible: false, gameAssets }),
      new GameObject2D('game-ready/scenery/do-trsta/kuca-04.webp', { width: 90, visible: false, gameAssets }),
      new GameObject2D('game-ready/scenery/crkva-do-trsta.webp', { width: 78, visible: false, gameAssets }),
    ]
    this.children.push(this.forest, ...this.buildings)
    this.clouds = []
    this.skies = new Map()
    this.seas = new Map()
    this.road = null
    this.sprites = new Map()
    this.raster = raster
    this.alignRoad(groundY)
  }

  async loaded() {
    if (this.road) return
    await Promise.all(this.children.map(sprite => imageReady(sprite.image, sprite.imageLoaded)))
    this.prepare()
  }

  stageAt(distance) {
    return stages[Math.min(stages.length - 1, Math.floor(distance / this.stageLength))]
  }

  /** Paints the sky, the road and the faded scenery once their pictures have loaded. */
  prepare() {
    this.raster ??= { road: this.createRoad(), clouds: CLOUD_SHAPES.map(profile => this.createCloud(profile)),
      sprites: this.children.map(sprite => {
        const canvas = document.createElement('canvas')
        canvas.width = Math.ceil(sprite.width)
        canvas.height = Math.ceil(sprite.height)
        const paint = canvas.getContext('2d')
        paint.filter = 'saturate(55%) contrast(88%)'
        paint.drawImage(sprite.image, 0, 0, canvas.width, canvas.height)
        return canvas
      }) }
    this.road = this.raster.road
    this.clouds = this.raster.clouds
    for (const [id, landscape] of Object.entries(LANDSCAPES)) {
      const sky = ctx.createLinearGradient(0, 0, 0, this.groundY)
      landscape.sky.forEach((color, index) => sky.addColorStop([0, .8, 1][index], color))
      this.skies.set(id, sky)
      if (!landscape.sea) continue
      const water = ctx.createLinearGradient(0, this.groundY - 100, 0, this.groundY - 20)
      water.addColorStop(0, landscape.sea[0])
      water.addColorStop(1, landscape.sea[1])
      this.seas.set(id, water)
    }
    this.children.forEach((sprite, index) => this.sprites.set(sprite, this.raster.sprites[index]))
  }

  /** Lays the road under the line the units stand on, in pixels. */
  alignRoad(groundLine) {
    this.groundY = groundLine - this.roadHeight / 2 + 3
  }

  get roadTop() {
    return this.groundY - 3
  }

  createCloud(profile) {
    const cloud = document.createElement('canvas')
    cloud.width = 260
    cloud.height = 44
    const paint = cloud.getContext('2d')
    for (const [index, points] of profile.entries()) {
      paint.fillStyle = CLOUD_COLORS[index]
      paint.beginPath()
      paint.moveTo(...points[0])
      for (const point of points.slice(1)) paint.lineTo(...point)
      paint.closePath()
      paint.fill()
    }
    return cloud
  }

  createRoad() {
    const tile = document.createElement('canvas')
    tile.width = TILE_WIDTH
    tile.height = Math.ceil(this.roadHeight)
    const paint = tile.getContext('2d')
    const gradient = paint.createLinearGradient(0, 0, 0, tile.height)
    gradient.addColorStop(0, '#a29a79')
    gradient.addColorStop(.35, '#b5a784')
    gradient.addColorStop(1, '#8d8968')
    paint.fillStyle = gradient
    paint.fillRect(0, 0, tile.width, tile.height)
    // Deterministic texture does not consume the combat's random sequence.
    for (let i = 0; i < 95; i++) {
      const x = (i * 73 + 17) % tile.width
      const y = (i * 37 + 11) % tile.height
      paint.fillStyle = i % 3 ? '#c2b492' : '#817e64'
      paint.fillRect(x, y, 2 + i % 4, 1)
    }
    paint.fillStyle = '#817f6330'
    for (const y of [tile.height * .25, tile.height * .65]) {
      paint.fillRect(0, y, tile.width, 3)
      for (let x = 0; x < tile.width; x += 16) paint.fillRect(x, y - 2, 5, 7)
    }
    return tile
  }

  ridge(distance, base, height, color) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(0, this.groundY)
    for (let x = -24; x <= viewport.width + 24; x += 24) {
      const worldX = x + distance
      const y = base + Math.sin(worldX / 240) * height + Math.sin(worldX / 93) * height * .25
      ctx.lineTo(x, y)
    }
    ctx.lineTo(viewport.width + 24, this.groundY)
    ctx.closePath()
    ctx.fill()
  }

  drawSprite(sprite, x, bottom, scale = 1) {
    if (!sprite.image.naturalWidth || !Number.isFinite(sprite.height)) return
    if (x + sprite.width * scale < 0 || x > viewport.width) return
    ctx.drawImage(this.sprites.get(sprite) || sprite.image, x, bottom - sprite.height * scale, sprite.width * scale, sprite.height * scale)
  }

  village(distance, depths) {
    const tileWidth = 1600
    ctx.save()
    const opacity = ctx.globalAlpha
    for (const depth of depths) {
      const phase = distance * depth.speed % tileWidth
      const bottom = this.groundY - depth.setback
      ctx.globalAlpha = opacity * depth.alpha
      for (let origin = -tileWidth - phase; origin < viewport.width; origin += tileWidth) {
        for (const x of depth.trees) this.drawSprite(this.forest, origin + x, bottom + 3, depth.scale)
        for (const [index, x] of depth.houses) {
          const sprite = this.buildings[index]
          this.drawSprite(sprite, origin + x, bottom, depth.scale)
          if (depth.setback > 15) continue
          ctx.strokeStyle = '#7f8062'
          ctx.lineWidth = 1.5
          ctx.beginPath()
          // Short fences frame each house.
          for (const start of [origin + x - 35, origin + x + sprite.width * depth.scale + 5]) {
            ctx.moveTo(start, bottom - 7)
            ctx.lineTo(start + 30, bottom - 7)
            for (let post = start; post <= start + 30; post += 10) {
              ctx.moveTo(post, bottom)
              ctx.lineTo(post, bottom - 13)
            }
          }
          ctx.stroke()
        }
      }
    }
    ctx.restore()
  }

  renderClouds(distance) {
    const phase = distance * .04 % CLOUD_SPACING
    ctx.save()
    const opacity = ctx.globalAlpha
    for (let origin = -CLOUD_SPACING - phase; origin < viewport.width; origin += CLOUD_SPACING)
      for (const cloud of CLOUDS) {
        const image = this.clouds[cloud.shape]
        const x = origin + cloud.x
        const width = image.width * cloud.scale
        const height = image.height * cloud.scale
        if (x + width < 0 || x > viewport.width) continue
        ctx.globalAlpha = opacity * cloud.alpha
        ctx.drawImage(image, x, this.groundY * cloud.height - height, width, height)
      }

    ctx.restore()
  }

  renderLandscape(id, distance) {
    const ground = this.groundY
    const landscape = LANDSCAPES[id]
    ctx.save()
    ctx.fillStyle = this.skies.get(id)
    ctx.fillRect(0, 0, viewport.width, viewport.height)
    this.renderClouds(distance)
    landscape.ridges.forEach(([setback, height, color], index) =>
      this.ridge(distance * [.1, .24, .28][index], ground - setback, height, color))
    if (landscape.sea) {
      ctx.fillStyle = this.seas.get(id)
      ctx.fillRect(0, ground - 100, viewport.width, 100)
      this.ridge(distance * .22, ground - 40, 7, '#8e987d')
    }
    this.village(distance, landscape.village)
    ctx.fillStyle = landscape.field
    ctx.fillRect(0, ground - 8, viewport.width, viewport.height - ground + 8)
    ctx.restore()
  }

  render() {
    if (!this.road) return
    const distance = this.distance(), ground = this.groundY
    const stage = this.stageAt(distance), index = stages.indexOf(stage)
    const blend = Math.min(1, (distance - index * this.stageLength) / 400)
    ctx.save()
    if (index > 0 && blend < 1) {
      this.renderLandscape(stages[index - 1].id, distance)
      ctx.globalAlpha = blend
    }
    this.renderLandscape(stage.id, distance)
    ctx.globalAlpha = 1
    const phase = distance % TILE_WIDTH
    for (let x = -phase; x < viewport.width; x += TILE_WIDTH)
      ctx.drawImage(this.road, x, this.roadTop)
    ctx.fillStyle = LANDSCAPES[stage.id].verge
    const verge = this.roadHeight + this.roadTop
    ctx.fillRect(0, verge, viewport.width, 3)
    // Small tufts frame the road without crossing the aiming area.
    ctx.fillStyle = '#657b4d'
    for (let x = -(distance % 83); x < viewport.width; x += 83) {
      ctx.beginPath()
      ctx.moveTo(x, this.roadTop)
      ctx.lineTo(x + 3, ground - 11)
      ctx.lineTo(x + 6, ground - 4)
      ctx.lineTo(x + 10, ground - 8)
      ctx.lineTo(x + 13, this.roadTop)
      ctx.fill()
    }
    ctx.restore()
  }
}
