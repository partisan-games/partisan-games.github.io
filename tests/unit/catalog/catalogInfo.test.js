import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { createPageElements } from '../helpers/dom.js'
import { loadImages } from '../helpers/images.js'

/** The kinds whose every block tells what it is; soldiers have their uniform and scenery needs none (owner). */
const described = new Set(['vozila', 'avioni', 'letelice-3d', 'artiljerija', 'artiljerija-3d', 'brodovi'])

test('every machine and weapon of the catalog opens its Info with a sentence of what it is', async t => {
  createPageElements()
  loadImages(t)
  const picture = name => Object.assign(new THREE.Texture({ width: 256, height: 128 }), { name })
  t.mock.method(THREE.TextureLoader.prototype, 'load', (name, onLoad) => {
    const texture = picture(name)
    if (onLoad) queueMicrotask(() => onLoad(texture))
    return texture
  })
  t.mock.method(THREE.TextureLoader.prototype, 'loadAsync', async name => picture(name))
  t.mock.method(THREE.ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 512, height: 512 }))
    return {}
  })
  for (const Loader of [GLTFLoader, FBXLoader]) t.mock.method(Loader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
    return Loader === GLTFLoader ? new Loader().parseAsync(buffer, '') : new Loader().parse(buffer, '')
  })
  const { default: kinds } = await import('/catalog/stories/index.js')
  const { blockIntro } = await import('/catalog/blockStats.js')
  const { default: Stage2D } = await import('/catalog/Stage2D.js')
  const { default: GameClock } = await import('/core/runtime/GameClock.js')
  const silent = []
  for (const kind of kinds) for (const story of kind.stories) {
    if (!described.has(kind.id) && !story.catalogGroup?.includes('Oružje')) continue
    const clock = new GameClock()
    const stage = story.stage && story.stage !== Stage2D
      ? { controllers: [], session: { clock, scope: { add() {} } }, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(),
        add() {}, addBehind() {} }
      : new Stage2D({ pxPerMeter: story.pxPerMeter })
    const block = await story.create(stage, 1, story.looks?.[0]?.value)
    if (!/^[A-ZČĆŠĐŽ„].*\.$/u.test(blockIntro(story, block) ?? '')) silent.push(`${kind.id}/${story.id}`)
  }
  assert.deepEqual(silent, [])
})
