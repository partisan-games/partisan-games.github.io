import Scene from './Scene.js'
import Renderer2D from './Renderer2D.js'
import { canvas2d, viewport } from '/core/io/canvas2d.js'
import imageReady from '/core/io/imageReady.js'
import { wreckFor } from '/core/actor/sprites/wreckView.js'

/**
 * A 2D game. `view`, in the world's pixels `{ width, height }`, is the part of the world it must always show: scaled to
 * fit the screen whole, the rest of the screen showing more around it; without one the world is drawn one to one.
 * `phoneView` is the smaller part a phone shows, so its soldiers are bigger there.
 */
export default class Scene2D extends Scene {
  constructor({ canvas = canvas2d, view: required = null, phoneView = null, ...params }) {
    super({ canvas, ...params })
    viewport.required = required
    viewport.phone = phoneView
    viewport.hold()
    this.backgroundColor = null
    this.renderer = new Renderer2D({ canvas: this.canvas })
    this.audioWorldOffset = { x: 0, y: 0 }
    /** Top-left of the visible world; a scene with a camera moves it. Sounds off screen are not heard. */
    this.cameraX = this.cameraY = 0
    this.sceneAudio.setSpatialContext({
      coordinates: {
        dimensions: 2, unitsPerAudioUnit: 100, getWorldOffset: () => this.audioWorldOffset,
        getViewport: () => ({
          min: { x: this.cameraX, y: this.cameraY },
          max: { x: this.cameraX + this.width, y: this.cameraY + this.height },
        }),
      },
      getListener: () => {
        const player = this.audioPlayer?.() ?? this.player
        if (!player?.position) throw new Error('A spatial scene needs its actual player position')
        return { position: player.position, identity: player, revision: player.audioRevision ?? 0 }
      },
    })
  }

  /** Keep the pixels separate from mutable actors and from their load callbacks. */
  configureGameAssets(gameAssets, retained) {
    this.gameAssets = { ...gameAssets, images: retained?.images ?? new Map() }
  }

  takeReplayAssets() {
    const images = new Map([...(this.gameAssets?.images ?? [])].filter(([, image]) => image.complete && image.naturalWidth))
    return { assets: { images } }
  }

  /** Waits for the pictures of everything the scene draws, and the wreck of whatever starts destroyed. */
  imagesLoaded() {
    const withDescendants = children => children.flatMap(object =>
      [object, ...withDescendants(object.children || [])]
    )
    const roots = [...new Set([...this.children, this.player, this.background].filter(Boolean))]
    const images = withDescendants(roots).filter(({ image }) => image).flatMap(object => {
      // an object destroyed from the start, such as a ruin in the scenery, is drawn as its wreck at once
      const wreck = object.dead && wreckFor(object.image.src)
      return [imageReady(object.image, object.imageLoaded), ...wreck ? [imageReady(wreck)] : []]
    })
    return Promise.all(images)
  }

  /** The world the screen shows, in its pixels. */
  get width() {
    return viewport.width
  }

  get height() {
    return viewport.height
  }

  clear() {
    this.renderer.clear({ background: this.background, backgroundColor: this.backgroundColor, width: this.width,
      height: this.height })
  }

  /** Draws in the world's pixels, scaled to the screen and centred on it, with the screen round the world left empty. */
  draw() {
    const { ctx } = this.renderer, { scale, offset } = viewport
    if (offset.x || offset.y) ctx?.clearRect?.(0, 0, this.canvas.width, this.canvas.height)
    ctx?.setTransform?.(scale, 0, 0, scale, offset.x, offset.y)
    super.draw()
    ctx?.setTransform?.(1, 0, 0, 1, 0, 0)
  }

  /** What the scene's camera shows; each scene has its own renderer, so the camera is the scene's alone. */
  render() {
    this.renderer.cameraX = this.cameraX
    this.renderer.cameraY = this.cameraY
    this.renderer.drawObjects(this.children, { width: this.width, height: this.height })
  }
}
