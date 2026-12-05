import Scene2D from '/core/Scene2D.js'
import { drawSky } from '/core/io/canvas2d.js'
import Target from './Target.js'
import Dummy from './Dummy.js'
import Body from '/core/gameplay/bodies/Body.js'
import { sideProjection } from '/core/actor/projection.js'
import scales, { zoomStep } from './scales.js'
import stageColors from './stageColors.js'

/** The share of the view's height above the ground line, so the ground under the blocks is seen. */
const skyShare = .8

/**
 * An empty 2D world where one building block lives on its own: sky, ground, a camera and an unseen stand-in for the
 * player, for a block that flies or drives after one. The stage runs the controllers a story gives it, as a game does.
 * A block in metres is drawn through `projection`, at `pxPerMeter`, and its stand-in is `dummy`, until every block
 * is in metres.
 */
export default class Stage2D extends Scene2D {
  constructor({ pxPerMeter = scales.side, previewPixelsPerMeter = pxPerMeter } = {}) {
    super({ disableEvents: true, showControls: false })
    this.groundY = Math.round(this.height * skyShare)
    this.projection = sideProjection({ pxPerMeter, groundY: this.groundY })
    this.dummy = new Dummy({ x: this.width / 2 / pxPerMeter, y: 300 / pxPerMeter, size: { length: 9, height: 2.7, width: 9 } })
    /** What a block that follows the player follows, as high as a plane flies; it is not drawn. */
    this.target = new Target({ x: this.width / 2, y: this.groundY - 300 })
    // the target hears what the block does, as the player does in a game
    this.audioPlayer = () => this.target
    /** Preview magnification around the middle of the ground line, one zoom step nearer than the preview scale. */
    this.defaultZoom = zoomStep * previewPixelsPerMeter / pxPerMeter
    this.resetView()
  }

  /** How near the view is, kept when the same story is made anew, as for another look. */
  get view() {
    return { zoom: this.zoom }
  }

  set view({ zoom }) {
    this.zoom = zoom
  }

  /** Zooms the view in, or out with a `factor` below 1. */
  zoomBy(factor) {
    const zoom = this.zoom * factor
    if (zoom > 0 && Number.isFinite(zoom)) this.zoom = zoom
  }

  /** Restores the story's opening scale. */
  resetView() {
    this.zoom = this.defaultZoom
  }

  /** The address of the picture or atlas of `block` itself, its own or its view's, from the site's root. */
  artFile(block) {
    const src = (block.image ?? this.children.find(child => child.body === block)?.image)?.src
    if (src && !src.startsWith('data:')) return decodeURI(new URL(src, location.href).pathname)
  }

  /** Keeps `block` in the middle of the view, or with none lets the view stand. */
  follow(block = null) {
    this.followed = block
  }

  update(dt, t) {
    super.update(dt, t)
    if (!this.followed) return
    const x = this.followed instanceof Body ? this.projection.point(this.followed).x : this.followed.x
    this.cameraX = x - this.width / 2
  }

  clear() {
    const { ctx } = this.renderer
    const ground = this.groundY - this.cameraY
    drawSky(ground, stageColors.sky, stageColors.horizon, -this.cameraY)
    ctx.fillStyle = stageColors.ground
    ctx.fillRect(0, ground, this.width, this.height - ground)
  }

  /** A PNG of the view. */
  snapshot() {
    return this.canvas.toDataURL('image/png')
  }

  render() {
    this.renderer.cameraX = this.cameraX
    this.renderer.cameraY = this.cameraY
    const { ctx } = this.renderer, x = this.width / 2
    // Stories seen from above have no horizon and start in the middle of the canvas.
    const y = (this.groundY || this.height / 2) - this.cameraY
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(this.zoom, this.zoom)
    ctx.translate(-x, -y)
    super.render()
    ctx.restore()
  }

}
