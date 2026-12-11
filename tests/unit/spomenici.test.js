import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import sharp from 'sharp'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { createPageElements } from './helpers/dom.js'
import GameSession from '/core/runtime/GameSession.js'
import GameLoop from '/core/GameLoop.js'
import World from '/core/World.js'

const parsed = (Loader, parse) => async url => {
  const data = await readFile(new URL(`../..${url}`, import.meta.url))
  return parse(new Loader(), data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength))
}

/** A 2D context that draws nothing, for the signposts' boards; happy-dom has none. */
const context = new Proxy({}, { get: () => () => ({ width: 0 }), set: () => true })

async function level(t) {
  createPageElements()
  t.mock.method(HTMLCanvasElement.prototype, 'getContext', () => context)
  t.mock.method(THREE.TextureLoader.prototype, 'load', (_url, onLoad) => {
    const texture = new THREE.Texture()
    onLoad?.(texture)
    return texture
  })
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 64, height: 64 }))
    return {}
  })
  t.mock.method(FBXLoader.prototype, 'loadAsync', parsed(FBXLoader, (loader, data) => loader.parse(data, '')))
  t.mock.method(GLTFLoader.prototype, 'loadAsync', parsed(GLTFLoader, (loader, data) => loader.parseAsync(data, '')))
  const { default: SpomeniciScene } = await import('/scenes/spomeniks/Main.js')
  const { default: UI } = await import('/ui/UI.js')
  const game = Object.assign(Object.create(SpomeniciScene.prototype), {
    scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(75, 16 / 9, .1, 1000),
    canvas: document.getElementById('canvas-2d'),
    session: new GameSession(), gameLoop: new GameLoop(() => {}), world: new World(), syncSounds() {},
  })
  game.ui = new UI(game, { showControls: false })
  await game.init()
  return game
}

test('the terrain of the monuments follows its heightmap, and the partisan begins standing on it', async t => {
  const game = await level(t)
  const terrain = game.scene.children.find(child => child.material?.uniforms?.heightmap)
  const { data, info } = await sharp('assets/images/heightmaps/yu-crop.png').raw().toBuffer({ resolveWithObject: true })
  // the model's own height, as the heightmap gives it a metre for each 12 greys, within the 1.81 m its README measures
  const heightAt = (x, z) => {
    const column = (x + info.width / 2) * (info.width - 1) / info.width, row = (z + info.height / 2) * (info.height - 1) / info.height
    const grey = (c, r) => data[(Math.min(r, info.height - 1) * info.width + Math.min(c, info.width - 1)) * info.channels]
    const c = Math.floor(column), r = Math.floor(row), u = column - c, v = row - r
    return ((grey(c, r) * (1 - u) + grey(c + 1, r) * u) * (1 - v) + (grey(c, r + 1) * (1 - u) + grey(c + 1, r + 1) * u) * v) / 12
  }
  const raycaster = new THREE.Raycaster()
  for (const [x, z] of [[0, 2], [-50, -100], [40, -40], [-46, -20], [100, 90], [-120, 60]]) {
    raycaster.set(new THREE.Vector3(x, 100, z), new THREE.Vector3(0, -1, 0))
    const [hit] = raycaster.intersectObject(terrain)
    assert.ok(Math.abs(hit.point.y - heightAt(x, z)) < 1.9, `${x}, ${z}`)
  }
  // on the ground, or on what stands on it there, not under the hill as a body born at height 0 was
  const { body } = game.audioPlayer()
  assert.ok(body.y > heightAt(body.x, body.z) + .5)
})
