import * as THREE from 'three'
import Scene from './Scene.js'
import DrawnPixels from './DrawnPixels.js'
import { audioListener } from '/core/io/audio/audio3d.js'
import { hasBlockingUi } from '/core/io/inputContext.js'
import { displayArea } from '/core/io/display.js'
import runCleanups from './runtime/runCleanups.js'
import { isHandheld } from '/config.js'
import { skyGradients } from '/core/constants.js'

// One renderer per canvas for the whole site: games draw on the same canvas, and a new renderer
// would leave the previous one's state and shaders on the graphics card.
const renderers = new WeakMap()
/**
 * The most screen pixels drawn for one of the page's: more only cost the battery, and a phone's 3× screen would draw
 * nine times the pixels, so it draws at most 1.5.
 */
const pixelRatio = { most: 2, phone: 1.5 }

/** How many pixels it draws for one of the page's, on a phone or not, at the screen's `devicePixelRatio`. */
export const drawnPixelRatio = (handheld, devicePixelRatio) =>
  Math.min(handheld ? pixelRatio.phone : pixelRatio.most, devicePixelRatio)

/**
 * What each game, by its class, draws on this device, kept while the page is open: a game played again begins with the
 * pixels it came down to, while another, lighter one begins with all of them.
 */
const drawnPixels = new WeakMap()

/**
 * The outlines a game made to be drawn in them draws: its own `toon` (`true` or `'soft'`), but none on a phone,
 * as they double the drawing and its small screen hardly shows them (owner, 2026-11-30).
 */
export const drawsOutlines = (toon, handheld) => handheld ? false : toon

/**
 * Textures that the shared renderer uploaded again after their game had freed them. Three.js r160 keeps the last
 * shadow caster's texture in its shared depth material and can upload it in a later game, so the next game end frees it.
 */
const revived = new Set()

const freeTexture = texture => {
  texture.dispose()
  texture.onUpdate = () => revived.add(texture)
}
// a phone's dense screen hides the jagged edges that smoothing them would cost it dearly to hide (owner, 2026-12-06)
const rendererFor = canvas => {
  if (!renderers.has(canvas)) renderers.set(canvas, new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !isHandheld }))
  return renderers.get(canvas)
}

export default class Scene3D extends Scene {
  // a phone's start screen covers nearly all of it, so the smoke would only spend its battery there (owner)
  get hazeWhileLoading() {
    return !isHandheld
  }

  constructor({
    canvas = document.getElementById('canvas-3d'),
    canvasBackground = skyGradients.light,
    toon = false,
    ...rest
  } = {}) {
    super({ canvas, ...rest })
    // OrbitControls handles events immediately, even when the scene loop is paused.
    const guardCanvasInput = event => {
      if (this.session.state === 'running' && !this.ui.screen && !hasBlockingUi()) return
      event.preventDefault()
      event.stopImmediatePropagation()
    }
    const guardedEvents = ['pointerdown', 'pointermove', 'wheel']
    for (const type of guardedEvents)
      canvas.addEventListener(type, guardCanvasInput, { capture: true, passive: false })
    this.session.scope.add(() => {
      for (const type of guardedEvents) canvas.removeEventListener(type, guardCanvasInput, true)
    })
    this.scene = new THREE.Scene()
    this.scene.userData.audio = this.sceneAudio
    this.audioWorldOffset = { x: 0, y: 0, z: 0 }
    this.sceneAudio.setSpatialContext({
      coordinates: { dimensions: 3, unitsPerAudioUnit: 1, getWorldOffset: () => this.audioWorldOffset },
      getListener: () => audioListener(this.audioPlayer?.() ?? this.player),
    })
    const { width, height } = displayArea()
    this.camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000)
    this.camera.position.set(0, 5, 30)
    this.canvasBackground = canvasBackground

    // the canvas's own renderer, which an outline effect wraps without passing on compileAsync
    this.webglRenderer = this.renderer = rendererFor(this.canvas)
    this.renderer.setSize(width, height)
    const most = drawnPixelRatio(isHandheld, window.devicePixelRatio)
    if (!(drawnPixels.get(this.constructor)?.ratio <= most)) drawnPixels.set(this.constructor, new DrawnPixels(most))
    this.drawnPixels = drawnPixels.get(this.constructor)
    this.renderer.setPixelRatio(this.drawnPixels.ratio)
    this.renderer.shadowMap.enabled = true
    // Compare outlines in place without changing the scene's materials or lighting.
    const preview = new URLSearchParams(window.location.search).get('outline')
    const outline = ['on', 'soft', 'off'].includes(preview) ? preview : drawsOutlines(toon, isHandheld)
    if (outline === 'soft')
      this.createToonRenderer({ defaultThickness: 0.0015, defaultAlpha: 0.55 })
    else if (outline === 'on' || outline === true)
      this.createToonRenderer()
  }

  set canvasBackground(color) {
    this.canvas.style.background = color
  }

  set backgroundColor(color) {
    this.scene.background = new THREE.Color(color)
  }

  handleResize({ width, height }) {
    this.renderer.setSize(width, height)
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
  }

  keepPace(dt) {
    if (this.drawnPixels.frame(dt)) this.webglRenderer.setPixelRatio(this.drawnPixels.ratio)
  }

  /** Loads first-frame pictures and compiles shaders before the start, so neither delays the first play frame. */
  async imagesLoaded() {
    const pictures = (this.children || [])
      .filter(object => typeof object.imagesLoaded === 'function')
      .map(object => object.imagesLoaded())
    await Promise.all([super.imagesLoaded(), this.webglRenderer.compileAsync(this.scene, this.camera), ...pictures])
  }

  /**
   * Draws once what the choice added, such as the player's tank, its shaders compiled first without holding the page:
   * the models and pictures go to the graphics card while the loading sign still shows, not in the first frame of play.
   */
  async readyFirstFrame() {
    await this.webglRenderer.compileAsync(this.scene, this.camera)
    if (!this.ui.ended) this.render()
  }

  async createToonRenderer(options = {}) {
    const { OutlineEffect } = await import('three/examples/jsm/effects/OutlineEffect.js')
    this.renderer = new OutlineEffect(this.renderer, { defaultThickness: 0.0025, ...options })
  }

  /** A body has no mesh: only its model is put in the 3D scene, and nothing for what has none, as three.js warns. */
  add(...children) {
    this.addToWorld(...children)
    const meshes = children.filter(child => child.mesh).map(child => child.mesh)
    if (meshes.length) this.scene.add(...meshes)
  }

  /** Adds objects to the simulation when their meshes are managed separately. */
  addToWorld(...children) {
    super.add(...children)
  }

  addMesh(...meshes) {
    this.scene.add(...meshes)
  }

  remove(...children) {
    super.remove(...children)
    const meshes = children.filter(child => child.mesh).map(child => child.mesh)
    if (meshes.length) this.scene.remove(...meshes)
  }

  removeMesh(...meshes) {
    this.scene.remove(...meshes)
  }

  handleInput(dt) {
    super.handleInput(dt)
    this.controls?.update(dt)
  }

  /**
   * Wipes the shared canvas, which a game that ends does, so the next does not show this one's last frame while it
   * loads.
   */
  clear() {
    this.webglRenderer.clear()
  }

  /** Draws the frame, which the renderer clears itself. */
  draw() {
    this.render()
  }

  render() {
    // what was drawn in the last frame knows it by its number
    this.scene.userData.drawn = (this.scene.userData.drawn ?? 0) + 1
    this.renderer.render(this.scene, this.camera)
  }

  end() {
    runCleanups([
      () => super.end(),
      () => this.controls?.dispose(), // orbit controls listen on the canvas that the next scene reuses
      () => this.disposeScene(),
      // Three.js r180 uploads a geometry at most once per frame number, and counts the frame after the main pass but
      // before the shadows: a shadow caster freed after the last frame already carries the next game's first frame,
      // which would draw it with no vertices. A new number uploads the freed geometries again. Three.js counts the frame
      // before the main pass since #35099 (r188dev): drop this line after an upgrade past it.
      () => this.webglRenderer.info.render.frame++,
    ])
  }

  /** Detach static meshes before teardown; the receiving scene adopts them or releases them on cancellation. */
  takeReplayMeshes(assets, meshes) {
    meshes.forEach(mesh => mesh.removeFromParent())
    return { assets, release: () => {
      const detached = meshes.filter(mesh => !mesh.parent)
      if (detached.length) this.disposeScene(new THREE.Group().add(...detached))
    } }
  }

  /**
   * Frees what this game holds on the graphics card, which the shared renderer keeps otherwise.
   * A model shared with a later game is uploaded again when that game draws it.
   */
  disposeScene(scene = this.scene) {
    const seen = new Set()
    const cleanups = []
    const schedule = (resource, dispose = () => resource.dispose()) => {
      if (seen.has(resource)) return
      seen.add(resource)
      cleanups.push(dispose)
    }
    const textureCleanup = texture => schedule(texture, () => freeTexture(texture))
    if (scene === this.scene) {
      revived.forEach(textureCleanup)
      revived.clear()
    }
    const disposeTextures = values => Object.values(values).forEach(value => {
      if (value?.isTexture) textureCleanup(value)
      else if (value?.value?.isTexture) textureCleanup(value.value) // a shader uniform
    })
    scene.traverse(object => {
      if (object.isLight || object.isInstancedMesh) schedule(object) // shadow maps or instance buffers
      if (object.isSkinnedMesh) schedule(object.skeleton)
      if (object.geometry) schedule(object.geometry)
      for (const material of [object.material].flat().filter(Boolean)) {
        if (seen.has(material)) continue
        disposeTextures(material)
        if (material.uniforms) disposeTextures(material.uniforms)
        schedule(material)
      }
    })
    if (scene.background?.isTexture) textureCleanup(scene.background)
    runCleanups(cleanups)
  }
}
