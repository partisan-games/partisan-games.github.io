import { Box3, GridHelper, Spherical, Vector2, Vector3 } from 'three'
import Scene3D from '/core/Scene3D.js'
import { createFloor } from '/core3d/ground.js'
import { ambLight, dirLight } from '/core3d/light.js'
import { bodyBox, createOrbitControls } from '/core3d/helpers.js'
import optimizeGeometry from '/core3d/assets/optimizeGeometry.js'
import stageColors from './stageColors.js'
import { giveMaps, hasMaps, lookName, takeMaps } from './untextured.js'
import { wearOther, wearOwn, wornLook } from './pixelArt.js'
import { openingZoom3D } from './scales.js'
import runCleanups from '/core/runtime/runCleanups.js'

/** How far the floor reaches each way from the middle, in metres: far enough to see a plane fly on, land and stop. */
const floorSize = 500
/** The metres between the lines on the floor, which show a block move. */
const gridStep = 10
const viewDirection = new Vector3(1, .24, .72).normalize()
const viewRight = new Vector3().crossVectors(new Vector3(0, 1, 0), viewDirection).normalize()
const viewUp = new Vector3().crossVectors(viewDirection, viewRight)

/** Pixels in a line and in a page of a wheel event, for browsers that report a touchpad in lines, as Firefox does. */
const wheelPixels = [1, 16, 800]

/**
 * How far a two-finger touchpad scroll moves, in pixels across and up, or null for a wheel event that zooms: a pinch,
 * which browsers report as ctrl+wheel, or a mouse wheel, which steps one axis by whole, large notches.
 */
export function touchpadMove(event) {
  const scale = wheelPixels[event.deltaMode] ?? 1
  const across = event.deltaX * scale, up = event.deltaY * scale
  const mouseWheel = !event.deltaX && Number.isInteger(event.deltaY) && Math.abs(up) >= 48
  return event.ctrlKey || mouseWheel ? null : { across, up }
}

/** Project a box's half-size onto one of the camera's axes. */
/**
 * The box round what of `mesh` is shown: a part hidden for now, as the landed man under a canopy still in the air,
 * waiting where it was made, has no place in it. A sprite is drawn round its `center`, not round its position.
 */
function shownBox(mesh) {
  const box = new Box3()
  mesh.updateMatrixWorld(true)
  mesh.traverseVisible(part => {
    if (part.isSprite) {
      const size = part.getWorldScale(new Vector3())
      const middle = part.getWorldPosition(new Vector3())
        .add(new Vector3((.5 - part.center.x) * size.x, (.5 - part.center.y) * size.y, 0))
      box.union(new Box3().setFromCenterAndSize(middle, size))
    } else if (part.isMesh) box.union(new Box3().setFromObject(part))
  })
  return box
}

function extent(size, axis) {
  return (size.x * Math.abs(axis.x) + size.y * Math.abs(axis.y) + size.z * Math.abs(axis.z)) / 2
}

/** How much higher than its middle the view looks at a figure, so that it stands a little lower in it (owner, 2026-12-02). */
const figureLift = .3

/** Where the view looks at what of `mesh` `box` holds: its middle, or, for a figure with a head, `figureLift` higher. */
function aimOf(mesh, box) {
  const aim = box.getCenter(new Vector3())
  let figure = false
  mesh.traverse(part => {
    figure ||= part.isBone && /head$/i.test(part.name)
  })
  if (figure) aim.y += figureLift
  return aim
}

/**
 * The box a block is viewed by when all of its sort share one `frame`: its `width`, `height` and `length`, standing
 * where the block stands, so that a smaller one shows smaller in the same view. A frame of a `body` places a figure
 * by its body, whatever it carries, and others by all that is shown, as a gun with its crew; none without a `frame`.
 */
function frameBox(mesh, frame) {
  if (!frame) return
  let body = frame.body ? bodyBox(mesh) : new Box3()
  if (body.isEmpty()) body = shownBox(mesh)
  if (body.isEmpty()) return
  const center = body.getCenter(new Vector3())
  center.y = body.min.y + frame.height / 2
  return new Box3().setFromCenterAndSize(center, new Vector3(frame.width, frame.height, frame.length))
}

/**
 * An empty 3D world where one building block lives on its own: light, a floor and a camera that orbits the middle
 * with the mouse.
 */
/** The colours of a CSS gradient from top to bottom, each with where it stands, as a share of the height. */
export const gradientStops = css => [...css.matchAll(/(rgba?\([^)]*\)|#[\da-f]{3,8}|[a-z]+)\s+([\d.]+)%/gi)]
  .map(([, color, percent]) => [color, Number(percent) / 100])

export default class Stage3D extends Scene3D {
  constructor({ previewPixelsPerMeter, frame, openingZoom } = {}) {
    super({ disableEvents: true, showControls: false })
    this.previewPixelsPerMeter = previewPixelsPerMeter
    this.frameSize = frame
    this.openingZoom = openingZoom
    this.takenMaps = new Map()
    this.keptLook = new Map()
  }

  /** Whether the models are seen without their pictures, in their materials' colours. */
  get untextured() {
    return Boolean(this.bare)
  }

  set untextured(bare) {
    this.bare = bare
    if (!bare) giveMaps(this.takenMaps)
  }

  /** The look the models shown wear by default, `pixelArt` or `original`, if they have another; see `wearOther`. */
  get ownLook() {
    return wornLook(this.scene, this.keptLook)
  }

  /** Dresses the models shown in their other look, pixel art or original, or back in their own. */
  async wearOther(other) {
    if (other) await wearOther(this.scene, this.keptLook)
    else wearOwn(this.keptLook)
  }

  /** Whether the models shown wear pictures, so that they can be seen without them. */
  get pictured() {
    return hasMaps(this.scene, this.takenMaps)
  }

  /** The name of the pictures the models shown wear, if they give one. */
  get lookName() {
    return lookName(this.scene, this.takenMaps)
  }

  handleResize(area) {
    // the canvas's own renderer: an outline effect wrapping it has no size to give
    const previousHeight = this.webglRenderer.getSize(new Vector2()).y
    super.handleResize(area)
    if (this.previewPixelsPerMeter && this.controls && previousHeight > 0) this.zoomBy(previousHeight / area.height)
  }

  async init() {
    // the sun gives the shape and the shadow, the even light the side away from it
    ambLight({ scene: this.scene, intensity: Math.PI * .6 })
    dirLight({ scene: this.scene })
    this.addMesh(createFloor({ size: floorSize * 2, color: stageColors.ground }))
    const grid = new GridHelper(floorSize * 2, floorSize * 2 / gridStep, stageColors.grid, stageColors.grid)
    // just above the floor, so the two do not flicker
    grid.position.y = .01
    this.addMesh(grid)
    // what stays when a block is made anew in it
    this.setting = new Set(this.scene.children)
    this.camera.position.set(0, 3, 6)
    this.controls = await createOrbitControls(this.camera, this.renderer.domElement)
    this.controls.minDistance = 0
    // the catalogue's view turns all the way round, under the ground too, to see any side of a block (owner, 2026-12-02)
    this.controls.maxPolarAngle = Math.PI
    this.controls.target.set(0, 1, 0)
    this.enableTouchpadRotation()
  }

  /** A two-finger touchpad scroll orbits the preview; a pinch and a mouse wheel keep zooming. */
  enableTouchpadRotation() {
    const canvas = this.renderer.domElement
    const offset = new Vector3(), spherical = new Spherical()
    const rotate = event => {
      // a zoom stays with OrbitControls
      const move = touchpadMove(event)
      if (!move) return
      event.preventDefault()
      event.stopImmediatePropagation()
      offset.copy(this.camera.position).sub(this.controls.target)
      spherical.setFromVector3(offset)
      spherical.theta += move.across * .004
      spherical.phi += move.up * .004
      spherical.phi = Math.max(this.controls.minPolarAngle,
        Math.min(this.controls.maxPolarAngle, spherical.phi))
      spherical.makeSafe()
      this.camera.position.copy(this.controls.target).add(offset.setFromSpherical(spherical))
      this.camera.lookAt(this.controls.target)
      this.controls.update()
    }
    canvas.addEventListener('wheel', rotate, { capture: true, passive: false })
    this.session.scope.add(() => canvas.removeEventListener('wheel', rotate, true))
  }

  /**
   * Makes a block anew in this stage by `make`, as for another weapon, and takes off the one shown, with what it
   * brought, only once the new one is made, so the view never stands empty; gives the new block.
   */
  async swap(make) {
    const old = { objects: [...this.children], controllers: [...this.controllers],
      meshes: this.scene.children.filter(mesh => !this.setting.has(mesh)) }
    // what a story sets on its stage for its block, made anew with it
    delete this.setLook
    delete this.bareHands
    delete this.idle
    const block = await make()
    this.remove(...old.objects)
    this.scene.remove(...old.meshes)
    this.world.controllers = this.controllers.filter(controller => !old.controllers.includes(controller))
    runCleanups([...old.controllers, ...old.objects].map(owner => () => owner.end?.()))
    // a figure's bones are its own, while its shapes and pictures are shared with the new one through the model cache
    for (const mesh of old.meshes) mesh.traverse(part => part.isSkinnedMesh && part.skeleton.dispose())
    return block
  }

  /** Moves the camera nearer the middle it orbits, or farther with a `factor` below 1. */
  zoomBy(factor) {
    const { camera, controls } = this
    const offset = camera.position.clone().sub(controls.target).divideScalar(factor)
    camera.position.copy(controls.target).add(offset)
    controls.update()
  }

  /** Where the camera looks from and at, kept when the same story is made anew, as for another look or weapon. */
  get view() {
    return { position: this.camera.position.clone(), target: this.controls.target.clone() }
  }

  set view({ position, target }) {
    this.camera.position.copy(position)
    this.controls.target.copy(target)
    this.controls.update()
  }

  /** Frames `block` again as it was first shown, keeping whether the camera follows it. */
  resetView(block) {
    const { followed } = this
    this.frame(block)
    this.track(followed)
  }

  /** The address of the model file of `block` itself, the nearest to its mesh, not of what it carries. */
  artFile(block) {
    for (let level = [this.meshOf(block)].filter(Boolean); level.length; level = level.flatMap(({ children }) => children)) {
      const file = level.find(({ userData }) => userData.file)?.userData.file
      if (file) return file
    }
  }

  /**
   * How tall `block` is, in metres, measured on its visible mesh: a figure's own skinned body, not what it carries or
   * wears over it, `real` as it stands in the game and `nominal` as its model is made, before any pose; anything else
   * the whole of it, both the same.
   */
  heightOf(block) {
    const mesh = this.meshOf(block)
    if (!mesh) return
    const posed = bodyBox(mesh)
    if (posed.isEmpty()) {
      const box = new Box3().setFromObject(mesh, true)
      return box.isEmpty() ? undefined : { real: box.max.y - box.min.y, nominal: box.max.y - box.min.y }
    }
    const made = new Box3()
    mesh.traverseVisible(skin => {
      if (!skin.isSkinnedMesh) return
      if (!skin.geometry.boundingBox) skin.geometry.computeBoundingBox()
      made.union(skin.geometry.boundingBox.clone().applyMatrix4(skin.matrixWorld))
    })
    return { real: posed.max.y - posed.min.y, nominal: made.max.y - made.min.y }
  }

  /** How many triangles draw `block` as it is shown now: those of every visible mesh of it, each instance counted. */
  trianglesOf(block) {
    let triangles = 0
    this.meshOf(block)?.traverseVisible(part => {
      if (!part.isMesh || part.material.visible === false) return
      const { index, attributes: { position } } = part.geometry
      triangles += Math.floor((index ?? position).count / 3) * (part.count ?? 1)
    })
    return triangles
  }

  /** What shows `block`: its own mesh, or its view's. */
  meshOf(block) {
    return block.mesh ?? this.children.find(child => child.body === block)?.mesh
  }

  frameBillboard(mesh, slope) {
    if (!this.previewPixelsPerMeter) return false
    let sprite
    mesh.traverseVisible(child => {
      if (!sprite && child.isSprite) sprite = child
    })
    sprite ??= mesh.isSprite ? mesh : mesh.children.find(child => child.isSprite)
    if (!sprite) return false
    const center = sprite.getWorldPosition(new Vector3())
    center.addScaledVector(viewUp, sprite.getWorldScale(new Vector3()).y * (.5 - sprite.center.y))
    const height = this.renderer.getSize(new Vector2()).y
    const distance = height / (2 * slope * this.previewPixelsPerMeter)
    this.controls.target.copy(center)
    this.camera.position.copy(center).addScaledVector(viewDirection, distance)
    return true
  }

  /**
   * Frame the actor itself, including the initial altitude of birds and airships, and come nearer by `openingZoom`: two
   * zoom steps, unless its story sets its own.
   */
  frame(block) {
    const mesh = this.meshOf(block)
    if (!mesh) return
    const slope = Math.tan(this.camera.fov * Math.PI / 360)
    if (this.frameBillboard(mesh, slope) || this.frameWhole(mesh, slope)) this.zoomBy(this.openingZoom ?? openingZoom3D)
  }

  /** Aims the camera at all of `mesh`, or at its sort's shared frame, from where it just fits; false when it is empty. */
  frameWhole(mesh, slope) {
    optimizeGeometry(mesh)
    // The first rendered frame normally updates these, including each skinned mesh's inverse bind matrix.
    mesh.updateMatrixWorld(true)
    const box = frameBox(mesh, this.frameSize) ?? new Box3().setFromObject(mesh, true)
    if (box.isEmpty()) return false
    const center = aimOf(mesh, box), size = box.getSize(new Vector3())
    // Reserve space beside the actor for the panels and in front of it for the nearest wing or limb.
    const distance = extent(size, viewDirection) + Math.max(extent(size, viewUp) / (.76 * slope),
      extent(size, viewRight) / (.58 * slope * this.camera.aspect))
    this.controls.target.copy(center)
    this.camera.position.copy(center).addScaledVector(viewDirection, Math.max(this.camera.near * 2, distance))
    return true
  }

  /**
   * Turns the view onto `block`, from as far and at the angle the mouse left it, and keeps the camera orbiting it;
   * with none, lets the camera stay where it is.
   */
  follow(block = null) {
    if (block) {
      const mesh = this.meshOf(block), box = mesh && (frameBox(mesh, this.frameSize) ?? shownBox(mesh))
      const center = box && !box.isEmpty() ? aimOf(mesh, box) : new Vector3().copy(block.mesh?.position ?? block)
      const shift = center.sub(this.controls.target)
      this.camera.position.add(shift)
      this.controls.target.add(shift)
      this.controls.update()
    }
    this.track(block)
  }

  /** Keeps the camera orbiting `block` from where it is, or with none lets it stay. */
  track(block = null) {
    this.followed = block
    if (block) this.lastPosition = new Vector3().copy(block.mesh?.position ?? block)
  }

  /** A PNG of the view, drawn anew just before, as WebGL clears its picture once a frame is shown. */
  /** A canvas of the view with the sky behind it, which is the stage canvas's background, not drawn in it. */
  snapshot() {
    this.render()
    const { width, height } = this.canvas
    const picture = Object.assign(document.createElement('canvas'), { width, height })
    const context = picture.getContext('2d')
    const sky = context.createLinearGradient(0, 0, 0, height)
    for (const [color, at] of gradientStops(getComputedStyle(this.canvas).backgroundImage)) sky.addColorStop(at, color)
    context.fillStyle = sky
    context.fillRect(0, 0, width, height)
    context.drawImage(this.canvas, 0, 0)
    return picture
  }

  /** A model is shown to be looked at, so it stays sharp on a slow device too. */
  keepPace() {}

  /** The stage, and over it what a block draws in front of everything, as a gun seen from its seat. */
  render() {
    if (this.bare) takeMaps(this.scene, this.takenMaps, this.paint)
    super.render()
    for (const child of this.children) child.renderOver?.(this.renderer, this.camera.aspect)
  }

  update(dt, t) {
    super.update(dt, t)
    if (!this.followed || !this.controls) return
    // the camera moves with the block, so the view onto it stays as the mouse left it
    const position = this.followed.mesh?.position ?? this.followed
    this.lastPosition.sub(position)
    this.camera.position.sub(this.lastPosition)
    this.controls.target.sub(this.lastPosition)
    this.lastPosition.copy(position)
  }
}
