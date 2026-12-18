import * as THREE from 'three'
import Scene from './Scene.js'
import { audioListener } from '/core/io/audio/audio3d.js'
import { hasBlockingUi } from '/core/io/inputContext.js'
import runCleanups from './runtime/runCleanups.js'
import { isHandheld, isTouchScreen } from '/config.js'
import { skyGradients } from '/core/constants.js'

// One renderer per canvas for the whole site: games draw on the same canvas, and a new renderer
// would leave the previous one's state and shaders on the graphics card.
const renderers = new WeakMap()
/**
 * The most screen pixels drawn for one of the page's: more only cost the battery, and a phone's 3× screen would draw
 * nine times the pixels, so a touch screen draws at most 1.5.
 */
const pixelRatio = { most: 2, phone: 1.5 }

/** How many pixels it draws for one of the page's, on a touch screen or not, at the screen's `devicePixelRatio`. */
export const drawnPixelRatio = (touchScreen, devicePixelRatio) =>
  Math.min(touchScreen ? pixelRatio.phone : pixelRatio.most, devicePixelRatio)

/**
 * The outlines a game made to be drawn in them draws: its own `toon` (`true` or `'soft'`), but none on a touch screen,
 * as they double the drawing and a phone's small screen hardly shows them (owner, 2026-11-30).
 */
export const drawsOutlines = (toon, touchScreen) => touchScreen ? false : toon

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
  constructor({
    canvas = document.getElementById('canvas-3d'),
    canvasWidth = window.innerWidth,
    canvasHeight = window.innerHeight,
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
    this.camera = new THREE.PerspectiveCamera(75, canvasWidth / canvasHeight, 0.1, 1000)
    this.camera.position.set(0, 5, 30)
    this.canvasBackground = canvasBackground

    // the canvas's own renderer, which an outline effect wraps without passing on compileAsync
    this.webglRenderer = this.renderer = rendererFor(this.canvas)
    this.renderer.setSize(canvasWidth, canvasHeight)
    this.renderer.setPixelRatio(drawnPixelRatio(isTouchScreen, window.devicePixelRatio))
    this.renderer.shadowMap.enabled = true
    // Compare outlines in place without changing the scene's materials or lighting.
    const preview = new URLSearchParams(window.location.search).get('outline')
    const outline = ['on', 'soft', 'off'].includes(preview) ? preview : drawsOutlines(toon, isTouchScreen)
    if (outline === 'soft')
      this.createToonRenderer({ defaultThickness: 0.0015, defaultAlpha: 0.55 })
    else if (outline === 'on' || outline === true)
      this.createToonRenderer()

    this.handleResize = this.handleResize.bind(this)

    if (canvasWidth === window.innerWidth) {
      window.addEventListener('resize', this.handleResize)
      screen.orientation.addEventListener('change', this.handleResize)
    }
  }

  set canvasBackground(color) {
    this.canvas.style.background = color
  }

  set backgroundColor(color) {
    this.scene.background = new THREE.Color(color)
  }

  handleResize() {
    this.renderer.setSize(window.innerWidth, window.innerHeight)
    this.camera.aspect = window.innerWidth / window.innerHeight
    this.camera.updateProjectionMatrix()
  }

  /** Loads first-frame pictures and compiles shaders before the start, so neither delays the first play frame. */
  async imagesLoaded() {
    const pictures = (this.children || [])
      .filter(object => typeof object.imagesLoaded === 'function')
      .map(object => object.imagesLoaded())
    await Promise.all([super.imagesLoaded(), this.webglRenderer.compileAsync(this.scene, this.camera), ...pictures])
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
    this.renderer.render(this.scene, this.camera)
  }

  end() {
    runCleanups([
      () => super.end(),
      () => this.controls?.dispose(), // orbit controls listen on the canvas that the next scene reuses
      () => window.removeEventListener('resize', this.handleResize),
      () => screen.orientation.removeEventListener('change', this.handleResize),
      () => this.disposeScene(),
      // Three.js r180 uploads a geometry at most once per frame number, and counts the frame after the main pass but
      // before the shadows: a shadow caster freed after the last frame already carries the next game's first frame,
      // which would draw it with no vertices. A new number uploads the freed geometries again. Three.js counts the frame
      // before the main pass since #35099 (r188dev): drop this line after an upgrade past it.
      () => this.webglRenderer.info.render.frame++,
    ])
  }

  /**
   * Frees what this game holds on the graphics card, which the shared renderer keeps otherwise.
   * A model shared with a later game is uploaded again when that game draws it.
   */
  disposeScene(scene = this.scene) {
    const cleanups = [...revived].map(texture => () => freeTexture(texture))
    revived.clear()
    const disposeTextures = values => Object.values(values).forEach(value => {
      if (value?.isTexture) cleanups.push(() => freeTexture(value))
      else if (value?.value?.isTexture) cleanups.push(() => freeTexture(value.value)) // a shader uniform
    })
    scene.traverse(object => {
      if (object.isLight) cleanups.push(() => object.dispose()) // its shadow map
      if (object.isSkinnedMesh) cleanups.push(() => object.skeleton.dispose()) // the texture with its bones
      if (object.isInstancedMesh) cleanups.push(() => object.dispose()) // the places and colours of its copies
      if (object.geometry) cleanups.push(() => object.geometry.dispose())
      for (const material of [object.material].flat().filter(Boolean)) {
        disposeTextures(material)
        if (material.uniforms) disposeTextures(material.uniforms)
        cleanups.push(() => material.dispose())
      }
    })
    if (scene.background?.isTexture) cleanups.push(() => freeTexture(scene.background))
    runCleanups(cleanups)
  }
}
