import BattleBackground, { burning } from '/core/objects/BattleBackground.js'
import imageReady from '/core/io/imageReady.js'
import { viewport } from '/core/io/canvas2d.js'
import ScreenPicture from '/core/io/ScreenPicture.js'
import GroundLayer from './GroundLayer.js'

export const landscapeFilter = 'saturate(125%) brightness(106%) contrast(104%)'

/** The places of the 1941 uprising on Sava Kovačević's path, one for each round (owner's decision), for BattleBackground. */
export const places = {
  grahovo: {
    label: 'Grahovo, 1941', name: 'Grahovo',
    src: 'background/ustanak-mirno/grahovo.webp', width: 768, height: 512, ground: 852 / 1024,
    paintedSmoke: true, preserveAspect: true,
    props: [{ id: 'italian-fallen-side', x: 557, y: 753, scale: .41, flip: true }],
    ...burning(220, 387, .25, .6, 1.6),
  },
  vilusi: {
    label: 'Vilusi, 1941', name: 'Vilusi',
    src: 'background/ustanak-mirno/vilusi.webp', width: 768, height: 512, ground: 854 / 1024,
    paintedSmoke: true, preserveAspect: true,
    props: [
      { id: 'italian-fallen-side', x: 881, y: 772, scale: .42 },
      { id: 'blood-patch', x: 600, y: 828, scale: .35 },
      { id: 'partisan-fallen-prone', x: 611, y: 824, scale: .5, flip: true },
    ],
    ...burning(1320, 522, .25, 2.2, 2.9),
  },
  niksic: {
    label: 'Nikšić area, 1941', name: 'Nikšić',
    src: 'background/ustanak-mirno/niksic.webp', width: 768, height: 512, ground: 798 / 1024,
    paintedSmoke: true, preserveAspect: true,
    props: [
      { id: 'partisan-fallen-prone', x: 472, y: 754, scale: .46 },
      { id: 'italian-fallen-side', x: 876, y: 767, scale: .43 },
    ],
    ...burning(260, 475, .25, 4.1, 4.4),
  },
}

/** The order the rounds are fought in. */
export const placeOrder = ['grahovo', 'vilusi', 'niksic']

/** The background of each round, with the front layer of earth that shells cut into. */
export default class Battlefield {
  constructor({ canvas, groundY, wind, terrain, gameAssets, retained }) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.wind = wind
    this.time = 0
    this.groundY = groundY
    this.gameAssets = gameAssets
    this.images = retained?.images ?? new Map()
    this.createImage = src => {
      if (!this.images.has(src)) this.images.set(src, Object.assign(new Image(), { src }))
      return this.images.get(src)
    }
    /** The places made so far, in their order: each round makes the next, so its pictures load while this one is fought. */
    this.places = []
    this.audioChildren = this.places
    /** Every match, a new battlefield, begins at Grahovo, as its report says, and each round moves on to the next place. */
    this.nextPlace = 0
    this.ground = new GroundLayer({ width: viewport.width, height: viewport.height, floorY: terrain.floorY, surface: terrain.surface,
      gameAssets, createImage: this.createImage })
    terrain.view = this.ground
    /** The still picture of the first place, which a match played again takes over, and of the later one fought on. */
    this.firstPicture = retained?.picture ?? new ScreenPicture()
    this.laterPicture = new ScreenPicture()
    this.showNextPlace()
    if (retained) retained.picture = null
  }

  /** The still picture of the place shown. */
  get picture() {
    return this.place === this.places[0] ? this.firstPicture : this.laterPicture
  }

  /** The place of round `index` in the sequence, made the first time it is asked for. */
  placeAt(index) {
    this.places[index] ??= new BattleBackground(this.canvas, places[placeOrder[index]],
      { groundY: this.groundY, pictureFilter: landscapeFilter, gameAssets: this.gameAssets, createImage: this.createImage })
    return this.places[index]
  }

  /** The start screen previews the next place without advancing the sequence. */
  showNextPlace() {
    const next = this.placeAt(this.nextPlace)
    if (this.place === next) return
    this.place = next
    this.laterPicture.outdate()
    for (const place of this.places) place.active = place === this.place
    this.update(0)
  }

  /** Only a round that actually starts takes its place in the sequence. */
  startRound() {
    this.showNextPlace()
    this.nextPlace = (this.nextPlace + 1) % placeOrder.length
    this.placeAt(this.nextPlace)
  }

  /** The pictures of the place shown and of the ground; the next places load in play. */
  loaded() {
    return Promise.all([imageReady(this.place.image, this.place.imageLoaded), this.ground.loaded()])
  }

  update(dt) {
    this.time += dt
    for (const place of this.places) place.update(dt)
  }

  /** Paints the still picture of the place on `ctx`; false until all of it has loaded. */
  paintPicture(ctx) {
    const { place } = this
    if (place.scenery && [...place.scenery.images.values()].some(image => !image.complete || !image.naturalWidth)) return false
    ctx.imageSmoothingEnabled = false
    if (!place.renderPicture(this.time, ctx)) return false
    // The far edge of the field meets the cutaway through a narrow band of earth and grass.
    const edge = place.groundY - 5
    const depth = this.ground.top + 3 - edge
    const contact = ctx.createLinearGradient(0, edge, 0, edge + depth)
    contact.addColorStop(0, 'rgba(105, 92, 57, 0)')
    contact.addColorStop(.28, 'rgba(105, 92, 57, .19)')
    contact.addColorStop(1, 'rgba(91, 78, 51, .62)')
    ctx.fillStyle = contact
    ctx.fillRect(0, edge, viewport.width, depth)
    if (place.propCanvas) {
      place.propCanvas.width = place.propCanvas.height = 0
      place.propCanvas = null
    }
    return true
  }

  render() {
    const { place, ctx, wind } = this
    ctx.save()
    ctx.imageSmoothingEnabled = false
    if (this.picture.draw(ctx, still => this.paintPicture(still)))
      place.renderEffects(this.time, wind ? wind.drift * place.efekti.width / viewport.width : undefined)
    this.ground.render(ctx)
    ctx.restore()
  }

  takeReplayAssets() {
    const assets = { images: new Map([...this.images].filter(([, image]) => image.complete && image.naturalWidth)),
      picture: this.firstPicture }
    this.firstPicture = new ScreenPicture()
    return { assets, release: () => {
      assets.picture?.dispose()
      assets.picture = null
    } }
  }

  dispose() {
    this.firstPicture.dispose()
    this.laterPicture.dispose()
    this.ground.dispose()
  }
}
