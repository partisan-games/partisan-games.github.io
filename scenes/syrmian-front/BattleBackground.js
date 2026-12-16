import { assets } from '/config.js'
import { viewport } from '/core/io/canvas2d.js'
import Sound from '/core/io/audio/SoundSource.js'
import renderLayers from './renderLayers.js'
import imageReady from '/core/io/imageReady.js'
import SceneryLayer from '/core/SceneryLayer.js'

/** A smoke column over a burning spot, with its look; spots without their own column get this one. */
const defaultColumn = { broj: 26, trajanje: 16, speed: 16, vetar: 3, sirenje: 5, vijuganje: 8, nijansa: 40 }

/** A burning spot of a picture's metadata, in its source pixels, as a fire and a smoke column in the effects layer. */
const burning = (x, y, intensity, faza, seme) => ({
  pozari: [{ x: x / 2, y: y / 2, velicina: intensity, faza }],
  stuboviDima: [{ x: x / 2, y: y / 2, faza, seme, ...defaultColumn }],
})

/** Several burning spots of one picture, each `[x, y, intensity, faza, seme]` in its source pixels. */
const burningSpots = spots => spots.map(spot => burning(...spot))
  .reduce((all, spot) => ({ pozari: [...all.pozari, ...spot.pozari], stuboviDima: [...all.stuboviDima, ...spot.stuboviDima] }))

/**
 * The places a battle can be fought in front of: a picture and where it burns. Fires and smoke columns are in the
 * pixels of the effects layer, half the picture's size; a fire's `velicina` is its strength. `ground` is the share of
 * the picture's height where its flat strip of ground begins, which is drawn on the scene's ground line.
 */
export const battlefields = {
  city: {
    src: 'background/razrusen-grad-ww2-pixel.webp', width: 724, height: 543, ground: 395 / 543,
    props: [
      { id: 'opel-blitz', x: 535, y: 766, scale: .43 },
      { id: 'partisan-fallen-prone', x: 997, y: 786, scale: .46, flip: true },
    ],
    pozari: [
      { x: 176, y: 365, velicina: 1, faza: 0 },
      { x: 520, y: 241, velicina: .65, faza: 2.7 },
      { x: 604, y: 230, velicina: .4, faza: 5.1 },
    ],
    stuboviDima: [
      { x: 520, y: 241, faza: 2.7, broj: 32, trajanje: 16, speed: 18, vetar: 1.9, sirenje: 4.1, vijuganje: 5, seme: 1.3, nijansa: 36 },
      { x: 604, y: 230, faza: 5.1, broj: 26, trajanje: 17, speed: 16, vetar: 5.4, sirenje: 6.2, vijuganje: 11, seme: 4.7, nijansa: 45 },
    ],
  },
  // its source pixels halved
  bihac: {
    src: 'background/bihac-ww2-pixel.webp', width: 768, height: 512, ground: 818 / 1024,
    props: [
      { id: 'blood-smear', x: 358, y: 806, scale: .32 },
      { id: 'partisan-fallen-prone', x: 367, y: 801, scale: .43 },
    ],
    pozari: [{ x: 85, y: 272, velicina: .55, faza: 0 }, { x: 705, y: 284, velicina: .6, faza: 2.7 }],
    stuboviDima: [{ x: 388, y: 249, faza: 1.2, seme: 1.3, ...defaultColumn }],
  },
  // the raid of May 1944, with nothing burning
  drvar: {
    src: 'background/drvar-spring-1944-pixel.webp', width: 768, height: 512, ground: 814 / 1024,
    props: [
      { id: 'german-fallen-supine', x: 1120, y: 775, scale: .42, flip: true },
      { id: 'partisan-fallen-prone', x: 461, y: 802, scale: .51, flip: true },
    ],
    pozari: [], stuboviDima: [],
  },
  uzice: {
    src: 'background/uzice-ww2-pixel.webp', width: 768, height: 512, ground: 813 / 1024,
    props: [
      { id: 'partisan-fallen-prone', x: 1338, y: 789, scale: .44 },
    ],
    pozari: [{ x: 670, y: 295, velicina: .6, faza: 0 }, { x: 500, y: 270, velicina: .3, faza: 4.2 }],
    stuboviDima: [{ x: 610, y: 254, faza: 2.4, seme: 3.6, ...defaultColumn }],
  },
  sremFront1944: {
    label: 'Syrmian Front, October 1944',
    src: 'background/srem-crno-belo/jesen-1944.webp', width: 768, height: 512, ground: 900 / 1024,
    paintedSmoke: true, preserveAspect: true,
    props: [
      { id: 'pak38', x: 1050, y: 865, scale: .49 },
      { id: 'german-fallen-supine', x: 1001, y: 885, scale: .42, flip: true },
      { id: 'blood-patch', x: 485, y: 895, scale: .42 },
      { id: 'partisan-fallen-prone', x: 501, y: 890, scale: .55, flip: true },
    ],
    // three, as the owner chose: the broken roof, the trench timber and a farm on the plain
    ...burningSpots([[280, 800, .3, 0, 1.1], [960, 820, .2, 4.1, 3.4], [1160, 685, .15, 1.4, 5.2]]),
  },
  // Selected animated Batina: sky, drifting clouds, environment and ambient characters.
  batina: {
    label: 'Batina, November 1944',
    src: 'background/srem-crno-belo/batina.webp', layers: 'background/batina-1944/', actors: false, preserveAspect: true,
    skyColors: ['#dedede', '#f4f4f4'],
    cloudFilter: 'grayscale(100%)',
    width: 768, height: 512, ground: 930 / 1024, pozari: [], stuboviDima: [],
    props: [
      { id: 'partisan-fallen-prone', x: 461, y: 916, scale: .47, flip: true },
      { id: 'blood-smear', x: 1037, y: 920, scale: .39 },
      { id: 'german-fallen-supine', x: 1047, y: 916, scale: .52, flip: true },
    ],
  },
  sremFront1945: {
    label: 'Syrmian Front, April 1945',
    src: 'background/srem-crno-belo/prolece-1945.webp', width: 768, height: 512, ground: 930 / 1024,
    paintedSmoke: true, preserveAspect: true,
    props: [
      { id: 'field-gun-wreck', x: 1340, y: 920, scale: .42 },
      { id: 'opel-blitz', x: 1233, y: 920, scale: .39, flip: true },
      { id: 'german-fallen-supine', x: 1093, y: 915, scale: .44 },
      { id: 'blood-pool', x: 449, y: 925, scale: .38 },
      { id: 'partisan-fallen-prone', x: 462, y: 920, scale: .56 },
    ],
    // the ruined house, the trench and the wrecked gun
    ...burningSpots([[310, 820, .3, 3.2, 3.9], [960, 860, .2, .9, 2.1], [1340, 908, .2, 5.3, 4.6]]),
  },
  grahovo: {
    label: 'Grahovo, 1941',
    src: 'background/ustanak-mirno/grahovo.webp', width: 768, height: 512, ground: 852 / 1024,
    paintedSmoke: true, preserveAspect: true,
    props: [{ id: 'italian-fallen-side', x: 557, y: 753, scale: .41, flip: true }],
    ...burning(220, 387, .25, .6, 1.6),
  },
  vilusi: {
    label: 'Vilusi, 1941',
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
    label: 'Nikšić area, 1941',
    src: 'background/ustanak-mirno/niksic.webp', width: 768, height: 512, ground: 798 / 1024,
    paintedSmoke: true, preserveAspect: true,
    props: [
      { id: 'partisan-fallen-prone', x: 472, y: 754, scale: .46 },
      { id: 'italian-fallen-side', x: 876, y: 767, scale: .43 },
    ],
    ...burning(260, 475, .25, 4.1, 4.4),
  },
}

/**
 * A battlefield picture with its fires and smoke drawn live over it; the fire is heard from where it burns, if anywhere. The
 * picture's ground strip lands on `groundY`, the scene's ground line, which is where its own ground is by default.
 * A place with `layers` is a folder of animated layers (base.webp, clouds.webp, actors.png and layout.json), which
 * renderLayers composes by the scene's time, instead of one still picture.
 */
export default class BattleBackground {
  constructor(canvas, place = battlefields.city, { groundY, pictureFilter = 'sepia(20%)' } = {}) {
    const { width, height, pozari } = place
    const points = () => pozari.map(fire => this.toCanvas(fire.x, fire.y))
    const area = () => ({
      min: { x: Math.min(...points().map(p => p.x)), y: Math.min(...points().map(p => p.y)) },
      max: { x: Math.max(...points().map(p => p.x)), y: Math.max(...points().map(p => p.y)) },
    })
    this.fireSound = new Sound('fire.mp3', { volume: .6, loop: true, profile: 'fire', ambienceKey: this, spatial: { getArea: area } })
    this.sounds = [this.fireSound]
    this.place = place
    this.canvas = canvas
    this.sceneGroundY = groundY
    this.pictureFilter = pictureFilter
    this.ctx = canvas.getContext('2d')
    this.image = new Image()
    this.image.src = `${assets.images}${place.src}`
    if (place.layers)
      this.imageLoaded = this.loadLayers(`${assets.images}${place.layers}`)

    if (place.props?.length) {
      this.scenery = new SceneryLayer(place.props)
      this.imageLoaded = Promise.all([this.imageLoaded, this.scenery.ready])
    }
    if (place.paintedSmoke) {
      this.smokeImage = new Image()
      this.smokeImage.src = `${assets.images}game-ready/efekti/dim-pramenovi/sprites.webp`
      this.imageLoaded = Promise.all([this.imageLoaded, imageReady(this.smokeImage)])
    }
    // Scene.imagesLoaded owns the rejection; loading may fail before it starts waiting.
    this.imageLoaded?.catch(() => {})
    this.efekti = document.createElement('canvas')
    this.efekti.width = width
    this.efekti.height = height
    this.crtez = this.efekti.getContext('2d')
    this.vreme = 0
    /** Whether the battlefield is shown, so its fire is heard. */
    this.active = true
  }

  /**
   * The scene waits for every layer before starting; a failed resource follows its loading error path. A place with
   * `actors: false` shows no living things, so their clips are not loaded (owner's choice for Batina: only clouds move).
   */
  async loadLayers(folder) {
    const image = name => Object.assign(new Image(), { src: `${folder}${name}` })
    const clouds = image('clouds.webp'), actors = this.place.actors === false ? null : image('actors.png')
    const [layout] = await Promise.all([
      fetch(`${folder}layout.json`).then(response => {
        if (!response.ok) throw new Error(`Background layout could not be loaded: ${folder}layout.json`)
        return response.json()
      }),
      imageReady(this.image), imageReady(clouds), actors && imageReady(actors),
    ])
    this.scene = Object.assign(document.createElement('canvas'), { width: layout.width, height: layout.height })
    this.layers = { render: renderLayers, layout, images: { base: this.image, clouds, ...actors && { actors } } }
  }

  /** The picture to draw now: the still one, or the animated layers composed at time `t`. */
  picture(t) {
    let picture = this.image
    if (this.place.layers) {
      const { layers, scene } = this
      if (!layers || !Object.values(layers.images).every(image => image.complete && image.naturalWidth)) return null
      layers.render(scene.getContext('2d'), layers.images, layers.layout, t, {
        actors: Boolean(layers.images.actors), skyColors: this.place.skyColors, cloudFilter: this.place.cloudFilter,
      })
      picture = scene
    }
    if (!this.scenery) return picture
    this.propCanvas ??= Object.assign(document.createElement('canvas'), {
      width: picture.naturalWidth ?? picture.width, height: picture.naturalHeight ?? picture.height,
    })
    const ctx = this.propCanvas.getContext('2d')
    ctx.clearRect(0, 0, this.propCanvas.width, this.propCanvas.height)
    ctx.drawImage(picture, 0, 0)
    this.scenery.render(ctx)
    return this.propCanvas
  }

  /** Where the scene's ground line is on the canvas. */
  get groundY() {
    return this.sceneGroundY ?? viewport.height * this.place.ground
  }

  /** Crop a narrow viewport instead of stretching the houses and mountains vertically. */
  get pictureWidth() {
    const { width, height, ground, preserveAspect } = this.place
    return preserveAspect ? Math.max(viewport.width, this.groundY * width / (height * ground)) : viewport.width
  }

  /** A point of the effects layer on the screen, above and below the ground line as the picture is drawn. */
  toCanvas(x, y) {
    const { width, height, ground } = this.place
    const horizon = height * ground, { groundY } = this
    return {
      x: (viewport.width - this.pictureWidth) / 2 + x * this.pictureWidth / width,
      y: y < horizon
        ? (this.place.preserveAspect ? groundY + (y - horizon) * this.pictureWidth / width : y * groundY / horizon)
        : groundY + (y - horizon) * (viewport.height - groundY) / (height - horizon),
    }
  }

  /** Draws `picture` with its ground strip on the ground line: the part above stretched to it, the rest below it. */
  drawOnGround(picture, width, height, ctx = this.ctx) {
    const { groundY, pictureWidth } = this
    const left = (viewport.width - pictureWidth) / 2
    const horizon = height * this.place.ground
    const visibleHeight = this.place.preserveAspect ? groundY * width / pictureWidth : horizon
    ctx.drawImage(picture, 0, horizon - visibleHeight, width, visibleHeight, left, 0, pictureWidth, groundY)
    ctx.drawImage(picture, 0, horizon, width, height - horizon, left, groundY, pictureWidth, viewport.height - groundY)
  }

  update(dt) {
    this.vreme += dt
    this.fireSound.setPlaying(this.active && this.place.pozari.length > 0)
  }

  gustiDim(t, profil, windSpeed) {
    const ctx = this.crtez
    if (this.place.paintedSmoke) {
      if (!this.smokeImage.complete || !this.smokeImage.naturalWidth) return
      const { x, y, faza, broj, trajanje, speed, vetar, seme } = profil
      const life = Math.min(trajanje, 10), count = Math.min(broj, 12)
      for (let i = 0; i < count; i++) {
        const age = (t + faza + i * life / count) % life
        const frame = Math.min(7, Math.floor(age / life * 8))
        const size = 12 + Math.sqrt(age) * 6
        const across = x + age * (windSpeed ?? vetar) + Math.sin(age + seme + i) * age
        const up = y - 4 - age * speed * .65
        ctx.drawImage(this.smokeImage, frame * 128, 0, 128, 128,
          Math.round(across - size / 2), Math.round(up - size / 2), Math.ceil(size), Math.ceil(size))
      }
      return
    }
    const { x: izvorX, y: izvorY, faza, broj, trajanje, speed, vetar, sirenje, vijuganje, seme, nijansa } = profil
    for (let i = 0; i < broj; i++) {
      const starost = (t + faza + i * trajanje / broj) % trajanje
      const nestajanje = Math.min(1, starost / .8, (trajanje - starost) / 3)
      const razvitak = Math.min(1, starost / 3)
      const x = izvorX + starost * (windSpeed ?? vetar)
        + Math.sin(starost * .55 + seme) * vijuganje * razvitak
        + Math.sin(i * 2.3 + seme) * 3 * razvitak
      const y = izvorY - 5 - starost * speed
      const poluprecnik = (3 + Math.sqrt(starost) * sirenje)
        * (.85 + .2 * Math.sin(i * 1.7 + seme))
      const ton = nijansa + (i % 3) * 5
      ctx.fillStyle = `rgba(${ton}, ${ton - 1}, ${ton + 3}, ${nestajanje * .65})`
      // Unequal billows keep each column distinct instead of forming matching cones.
      ctx.beginPath()
      for (let deo = 0; deo < 5; deo++) {
        const angle = deo * Math.PI * 2 / 5 + i * 2.1 + seme
        const cx = Math.round(x + Math.cos(angle) * poluprecnik * .45)
        const cy = Math.round(y + Math.sin(angle) * poluprecnik * .35)
        const r = Math.max(1, Math.round(poluprecnik * (.6 + .15 * Math.sin(deo * 2 + i + seme))))
        ctx.moveTo(cx + r, cy)
        ctx.arc(cx, cy, r, 0, Math.PI * 2)
      }
      ctx.fill()
    }
  }

  dim(t, windSpeed) {
    const ctx = this.crtez
    for (const { x, y, velicina, faza } of this.place.pozari) {
      ctx.save()
      ctx.translate(x, y - 5 * velicina)
      ctx.scale(velicina, velicina)
      // Each puff follows a continuous path and fades before its slot is reused.
      for (let i = 0; i < 24; i++) {
        const trajanje = 6 + (i % 3) * .6
        const starost = (t + faza + i * trajanje / 24) % trajanje
        const napredak = starost / trajanje
        const alpha = Math.sin(Math.PI * napredak) ** 2 * .15
        const centarX = starost * (windSpeed === undefined ? 2 : windSpeed / velicina)
          + Math.sin(starost * .8 + i * 2.4) * starost * 1.1
        const centarY = -starost * 10
        const poluprecnik = 3 + starost * 2.7
        ctx.fillStyle = `rgba(76, 73, 71, ${alpha})`
        // Small overlapping pixel clusters, without a blurred or white halo.
        for (let red = -3; red <= 3; red++) {
          const polaSirine = Math.sqrt(1 - (red / 4) ** 2) * poluprecnik
          ctx.fillRect(
            Math.round(centarX - polaSirine),
            Math.round(centarY + red * poluprecnik / 4),
            Math.ceil(polaSirine * 2), Math.ceil(poluprecnik / 4)
          )
        }
      }
      ctx.restore()
    }
  }

  vatra(t, windSpeed = 0) {
    const ctx = this.crtez
    for (const { x, y, velicina, faza } of this.place.pozari) {
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(velicina, velicina)
      const vreme = t + faza
      // The base stays on the rubble; only the tips bend and change height.
      for (let i = -8; i <= 8; i++) {
        const visinaPlamena = (1 - Math.abs(i) / 12)
          * (13 + 4 * Math.sin(vreme * 5 + i * .7) + 3 * Math.sin(vreme * 8 - i))
        for (let h = 0; h < visinaPlamena; h++) {
          const otklon = Math.sin(vreme * 4 + h * .35 + i) * h * .12 + windSpeed / 60 * h
          ctx.fillStyle = h < visinaPlamena * .3 ? '#f6c768'
            : h < visinaPlamena * .65 ? '#df8739' : '#aa4829'
          ctx.fillRect(i + Math.round(otklon), -h, 1, 1)
        }
      }
      ctx.restore()
    }
  }

  renderPicture(t, ctx = this.ctx) {
    if (!this.image.complete || !this.image.naturalWidth) return false
    const picture = this.picture(t)
    if (!picture) return false
    ctx.save()
    ctx.filter = this.pictureFilter
    this.drawOnGround(picture, picture.naturalWidth ?? picture.width, picture.naturalHeight ?? picture.height, ctx)
    ctx.restore()
    return true
  }

  renderEffects(t, windSpeed) {
    const { ctx, efekti } = this
    this.crtez.clearRect(0, 0, this.efekti.width, this.efekti.height)
    for (const profil of this.place.stuboviDima) this.gustiDim(t, profil, windSpeed)
    if (!this.place.paintedSmoke) this.dim(t, windSpeed)
    this.vatra(t, windSpeed)
    ctx.save()
    ctx.imageSmoothingEnabled = false
    this.drawOnGround(efekti, efekti.width, efekti.height)
    ctx.restore()
  }

  render(t = this.vreme, windSpeed) {
    if (this.renderPicture(t)) this.renderEffects(t, windSpeed)
  }
}
