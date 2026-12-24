import { assets } from '/config.js'
import { viewport } from '/core/io/canvas2d.js'
import Sound from '/core/io/audio/SoundSource.js'
import renderLayers from './renderLayers.js'
import imageReady from '/core/io/imageReady.js'
import SceneryLayer from '/core/SceneryLayer.js'
import { assetUrl, assetVariant } from '/core/io/phoneAssets.js'
import imageAsset from '/core/io/imageAsset.js'
import ScreenPicture from '/core/io/ScreenPicture.js'

/** A smoke column over a burning spot, with its look; spots without their own column get this one. */
export const defaultColumn = { broj: 26, trajanje: 16, speed: 16, vetar: 3, sirenje: 5, vijuganje: 8, nijansa: 40 }

/** A burning spot of a picture's metadata, in its source pixels, as a fire and a smoke column in the effects layer. */
export const burning = (x, y, intensity, faza, seme) => ({
  pozari: [{ x: x / 2, y: y / 2, velicina: intensity, faza }],
  stuboviDima: [{ x: x / 2, y: y / 2, faza, seme, ...defaultColumn }],
})

/** Several burning spots of one picture, each `[x, y, intensity, faza, seme]` in its source pixels. */
export const burningSpots = spots => spots.map(spot => burning(...spot))
  .reduce((all, spot) => ({ pozari: [...all.pozari, ...spot.pozari], stuboviDima: [...all.stuboviDima, ...spot.stuboviDima] }))

/**
 * A battlefield picture with its fires and smoke drawn live over it; the fire is heard from where it burns, if anywhere.
 * A game gives its `place`: the picture and where it burns. Fires and smoke columns are in the pixels of the effects
 * layer, half the picture's size; a fire's `velicina` is its strength. `ground` is the share of the picture's height
 * where its flat strip of ground begins, which lands on `groundY`, the scene's ground line, by default where the
 * picture has it. A place with `layers` is a folder of animated layers (base.webp, clouds.webp, actors.png and
 * layout.json), which renderLayers composes by the scene's time, instead of one still picture.
 */
export default class BattleBackground {
  constructor(canvas, place, { groundY, pictureFilter = 'sepia(20%)', gameAssets,
    createImage = src => imageAsset(src, gameAssets) } = {}) {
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
    this.backgroundSize = gameAssets && {
      height: gameAssets.height,
      width: place.preserveAspect ? Math.max(gameAssets.width, this.pictureWidth * viewport.scale) : gameAssets.width,
      minScale: .75,
    }
    const path = assets.images + place.src
    this.variant = assetVariant(path, gameAssets, this.backgroundSize)
    this.image = createImage(this.variant?.url ?? path)
    if (place.layers)
      this.imageLoaded = this.loadLayers(`${assets.images}${place.layers}`, gameAssets, createImage)

    if (place.props?.length) {
      this.scenery = new SceneryLayer(place.props, { createImage })
      this.imageLoaded = Promise.all([this.imageLoaded, this.scenery.ready])
    }
    if (place.paintedSmoke) {
      const smokePath = `${assets.images}game-ready/efekti/dim-pramenovi/sprites.webp`
      this.smokeVariant = assetVariant(smokePath, gameAssets, { ratio: .4 })
      this.smokeImage = createImage(this.smokeVariant?.url ?? smokePath)
      this.imageLoaded = Promise.all([this.imageLoaded, imageReady(this.smokeImage)])
    }
    // Scene.imagesLoaded owns the rejection; loading may fail before it starts waiting.
    this.imageLoaded?.catch(() => {})
    this.efekti = document.createElement('canvas')
    this.efekti.width = width
    this.efekti.height = height
    this.crtez = this.efekti.getContext('2d')
    this.vreme = 0
    this.still = new ScreenPicture()
    /** Whether the battlefield is shown, so its fire is heard. */
    this.active = true
  }

  /**
   * The scene waits for every layer before starting; a failed resource follows its loading error path. A place with
   * `actors: false` shows no living things, so their clips are not loaded (owner's choice for Batina: only clouds move).
   */
  async loadLayers(folder, gameAssets, createImage) {
    const clouds = createImage(assetUrl(folder + 'clouds.webp', gameAssets, this.backgroundSize))
    const actors = this.place.actors === false ? null : createImage(folder + 'actors.png')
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
    const still = this.withProps()
    if (!this.place.layers) return still
    const { layers, scene } = this
    if (!layers) return null
    layers.render(scene.getContext('2d'), { ...layers.images, base: still }, layers.layout, t, {
      actors: Boolean(layers.images.actors), skyColors: this.place.skyColors, cloudFilter: this.place.cloudFilter,
    })
    return scene
  }

  /** The still picture with its props on it, put together once, when all have loaded. */
  withProps() {
    const { image, variant, scenery } = this
    if (!scenery) return image
    if (this.propCanvas?.complete) return this.propCanvas
    this.propCanvas ??= Object.assign(document.createElement('canvas'),
      { width: variant?.sourceWidth ?? image.naturalWidth, height: variant?.sourceHeight ?? image.naturalHeight })
    const ctx = this.propCanvas.getContext('2d')
    ctx.clearRect(0, 0, this.propCanvas.width, this.propCanvas.height)
    ctx.drawImage(image, 0, 0, this.propCanvas.width, this.propCanvas.height)
    scenery.render(ctx)
    this.propCanvas.complete = scenery.loaded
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
    const sourceWidth = picture.naturalWidth ?? width
    const sourceScaleY = (picture.naturalHeight ?? height) / height
    ctx.drawImage(picture, 0, (horizon - visibleHeight) * sourceScaleY, sourceWidth, visibleHeight * sourceScaleY,
      left, 0, pictureWidth, groundY)
    ctx.drawImage(picture, 0, horizon * sourceScaleY, sourceWidth, (height - horizon) * sourceScaleY,
      left, groundY, pictureWidth, viewport.height - groundY)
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
      const variant = this.smokeVariant
      const frameWidth = variant ? 128 * variant.width / variant.sourceWidth : 128
      const frameHeight = variant ? 128 * variant.height / variant.sourceHeight : 128
      for (let i = 0; i < count; i++) {
        const age = (t + faza + i * life / count) % life
        const frame = Math.min(7, Math.floor(age / life * 8))
        const size = 12 + Math.sqrt(age) * 6
        const across = x + age * (windSpeed ?? vetar) + Math.sin(age + seme + i) * age
        const up = y - 4 - age * speed * .65
        ctx.drawImage(this.smokeImage, frame * frameWidth, 0, frameWidth, frameHeight,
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
    const variant = picture === this.image && this.variant
    this.drawOnGround(picture, variant ? variant.sourceWidth : picture.naturalWidth ?? picture.width,
      variant ? variant.sourceHeight : picture.naturalHeight ?? picture.height, ctx)
    ctx.restore()
    return true
  }

  /** Draws the picture alone: a still one, its props loaded, is painted once and copied from then on. */
  drawPicture(t) {
    if (this.place.layers || this.scenery && !this.scenery.loaded) return this.renderPicture(t)
    return this.still.draw(this.ctx, ctx => {
      const painted = this.renderPicture(t, ctx)
      // the picture put together with its props is not needed again until the screen changes
      if (this.propCanvas) this.propCanvas.width = this.propCanvas.height = 0
      this.propCanvas = null
      return painted
    })
  }

  renderEffects(t, windSpeed) {
    if (!this.place.pozari.length && !this.place.stuboviDima.length) return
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
    if (this.drawPicture(t)) this.renderEffects(t, windSpeed)
  }

  /** Frees its prepared picture, as when its round is over. */
  dispose() {
    this.still.dispose()
  }
}
