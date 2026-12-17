import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Texture, TextureLoader } from 'three'
import { createPageElements } from '../helpers/dom.js'

test('Reset recreates the paratrooper in his initial camera frame after landing, repeatedly', async t => {
  createPageElements()
  document.body.insertAdjacentHTML('beforeend', '<nav id="catalog-list"></nav><aside id="catalog-panel"></aside>')
  t.mock.method(globalThis, 'requestAnimationFrame', () => 1)
  const addListener = window.addEventListener.bind(window)
  t.mock.method(window, 'addEventListener', (type, listener, options) => {
    if (type !== 'hashchange') addListener(type, listener, options)
  })
  t.mock.method(TextureLoader.prototype, 'loadAsync', async src => {
    const path = src.split('assets/images/')[1]
    const bytes = readFileSync('assets/images/' + path)
    const dimensions = bytes.readUInt32LE(21)
    return new Texture({ width: (dimensions & 0x3fff) + 1, height: (dimensions >>> 14 & 0x3fff) + 1 })
  })
  // the story as its module gives it, which the catalogue loads once it is shown
  const { default: storyIndex } = await import('/catalog/storyIndex.json', { with: { type: 'json' } })
  const entry = storyIndex.find(kind => kind.id === 'vojnici').stories.find(item => item.id === 'nemacki-padobranac')
  const story = (await import(entry.module))[entry.export][entry.at]
  const originalStage = story.stage
  const previousHash = location.hash
  t.after(() => {
    story.stage = originalStage
    history.replaceState(null, '', previousHash || '#')
  })
  let started
  const nextStart = () => new Promise(resolve => {
    started = resolve
  })
  class PreviewStage {
    constructor() {
      this.controllers = []
      this.children = []
      this.restores = 0
      this.gameLoop = { sceneLoop() {} }
    }
    async init() {}
    add(...objects) {
      this.children.push(...objects)
    }
    frame(body) {
      this.body = body
      this.cameraView = { altitude: body.y }
    }
    follow(block) {
      this.followed = block
    }
    artFile() {}
    start() {
      started(this)
    }
    end() {
      this.ended = true
    }
    get view() {
      return this.cameraView
    }
    set view(value) {
      this.restores++
      this.cameraView = value
    }
  }
  story.stage = PreviewStage
  history.replaceState(null, '', '#2d/vojnici/nemci/spreda/padobranski-mitraljezac')
  const firstStart = nextStart()
  await import('/catalog/main.js')
  let stage = await firstStart
  for (let reset = 0; reset < 2; reset++) {
    stage.body.setState('collapse')
    const view = stage.children.find(child => child.body === stage.body)
    view.update(0)
    view.update(4)
    stage.cameraView = { altitude: 0 }
    const old = stage
    const freshStart = nextStart()
    document.querySelector('[data-again]').click()
    stage = await freshStart
    assert.equal(old.ended, true)
    assert.notEqual(stage.body, old.body)
    assert.equal(stage.body.y, 25)
    assert.equal(stage.view.altitude, 25, 'the ground camera is not restored over the newly framed airborne actor')
    assert.equal(stage.restores, 0)
    const freshView = stage.children.find(child => child.body === stage.body)
    assert.equal(freshView.canopy.visible, true)
    assert.equal(freshView.landedMan.visible, false)
    assert.equal(freshView.cloth.visible, false)
  }
})
