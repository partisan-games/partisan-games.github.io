import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { createPageElements } from '../helpers/dom.js'

let Scene3D

before(async() => {
  createPageElements()
  Scene3D = (await import('/core/Scene3D.js')).default
})

/** Returns a function that tells whether the resource has been disposed. */
const watchDispose = resource => {
  let disposed = false
  resource.addEventListener('dispose', () => {
    disposed = true
  })
  return () => disposed
}

test('a 3D game frees its geometries, materials, textures, bones and shadow maps when it ends', () => {
  const scene = new THREE.Scene()
  const map = new THREE.Texture()
  const lava = new THREE.Texture()
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial({ map }))
  const shader = new THREE.ShaderMaterial({ uniforms: { lava: { value: lava } } })
  const bone = new THREE.Bone()
  const skinned = new THREE.SkinnedMesh(new THREE.BoxGeometry(), [shader])
  skinned.add(bone)
  skinned.bind(new THREE.Skeleton([bone]))
  const light = new THREE.DirectionalLight()
  light.shadow.map = new THREE.WebGLRenderTarget(1, 1)
  scene.add(mesh, skinned, light)
  const watched = {
    geometry: watchDispose(mesh.geometry), material: watchDispose(mesh.material), map: watchDispose(map),
    shader: watchDispose(shader), uniformTexture: watchDispose(lava), shadowMap: watchDispose(light.shadow.map),
  }
  let bonesFreed = false
  skinned.skeleton.dispose = () => {
    bonesFreed = true
  }

  Scene3D.prototype.disposeScene.call({ scene })

  for (const [name, disposed] of Object.entries(watched)) assert.ok(disposed(), name)
  assert.ok(bonesFreed, 'bones')
})

test('a 3D game frees the places of the copies of an instanced mesh when it ends', () => {
  const scene = new THREE.Scene()
  const copies = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial(), 3)
  scene.add(copies)
  let freed = false
  copies.addEventListener('dispose', () => {
    freed = true
  })
  Scene3D.prototype.disposeScene.call({ scene })
  assert.ok(freed, 'its instance matrix, which the renderer uploads as a buffer of its own')
})

test('a texture the shared renderer uploads again after its game ended is freed when the next 3D game ends', () => {
  const wall = new THREE.Texture()
  const scene = new THREE.Scene()
  scene.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshLambertMaterial({ map: wall })))
  Scene3D.prototype.disposeScene.call({ scene })
  const freedAgain = watchDispose(wall)

  wall.onUpdate(wall) // the renderer uploads the freed texture during the next game
  Scene3D.prototype.disposeScene.call({ scene: new THREE.Scene() })

  assert.ok(freedAgain())
})

test('a game that ends frees the shared portrait atlas its Italian soldiers draw their faces from', async t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', () => new THREE.Texture())
  const { default: soldierFace } = await import('/core3d/actor/derived/ww2/soldierFace.js')
  const materials = Array.from({ length: 6 }, () => new THREE.MeshStandardMaterial())
  materials[0].name = 'mat_10-Face.jpg'
  const figure = new THREE.SkinnedMesh(new THREE.BoxGeometry(), materials)
  const bone = new THREE.Bone()
  figure.add(bone)
  figure.bind(new THREE.Skeleton([bone]))
  const scene = new THREE.Scene()
  scene.add(figure)
  soldierFace(figure, { portrait: 0, jaw: 0, nose: 0, chin: 0 })
  const shader = { uniforms: {}, vertexShader: '#include <begin_vertex>', fragmentShader: '#include <map_fragment>' }
  materials[0].onBeforeCompile(shader)
  const atlas = shader.uniforms.faceAtlas.value
  const freed = watchDispose(atlas)

  Scene3D.prototype.disposeScene.call({ scene })

  assert.ok(freed())
})

test('a 3D game draws at most twice the page pixels, and on a phone one and a half times', async() => {
  const { drawnPixelRatio } = await import('/core/Scene3D.js')
  assert.equal(drawnPixelRatio(false, 3), 2)
  assert.equal(drawnPixelRatio(true, 3), 1.5)
  assert.equal(drawnPixelRatio(true, 1), 1, 'a plain screen draws one to one')
})

test('a game drawn in outlines draws them, but not on a phone, where they would double the drawing', async() => {
  const { drawsOutlines } = await import('/core/Scene3D.js')
  assert.equal(drawsOutlines(true, false), true)
  assert.equal(drawsOutlines('soft', false), 'soft', 'a game keeps its own kind of outline')
  assert.equal(drawsOutlines(true, true), false)
  assert.equal(drawsOutlines('soft', true), false)
  assert.equal(drawsOutlines(false, false), false)
})

test('a 3D game compiles the shaders of all it holds before the start, also when drawn in outlines', async() => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera()
  const compiled = []
  const webglRenderer = { compileAsync: async(...args) => compiled.push(args) }
  await Scene3D.prototype.imagesLoaded.call({ webglRenderer, renderer: {}, scene, camera, children: [] })
  assert.deepEqual(compiled, [[scene, camera]])
})

test('a 3D game waits for first-person pictures before showing the start screen', async() => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera()
  const webglRenderer = { compileAsync: async() => {} }
  let finishLoading
  const firstPersonImages = new Promise(resolve => {
    finishLoading = resolve
  })
  const firstPersonView = { imagesLoaded: () => firstPersonImages }
  const game = { webglRenderer, scene, camera, children: [firstPersonView] }
  let ready = false
  const loading = Scene3D.prototype.imagesLoaded.call(game).then(() => {
    ready = true
  })
  await Promise.resolve()
  assert.equal(ready, false)

  finishLoading()
  await loading
  assert.equal(ready, true)
})

test('a 3D game wipes the shared canvas as it ends, so the next does not show its last frame while loading', () => {
  const calls = []
  const webglRenderer = { clear: () => calls.push('clear') }
  const renderer = { render: () => calls.push('render') }
  Scene3D.prototype.clear.call({ webglRenderer })
  assert.deepEqual(calls, ['clear'])
  // a frame is cleared by the renderer itself, not twice
  Scene3D.prototype.draw.call({ renderer, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(),
    render: Scene3D.prototype.render })
  assert.deepEqual(calls, ['clear', 'render'])
})

test('a 3D game puts in its scene only the meshes of what it adds, and asks three.js nothing for what has none', () => {
  const added = [], scene = { add: (...objects) => added.push(objects) }
  const game = { scene, world: { add() {} }, syncSounds() {}, addToWorld() {} }
  Scene3D.prototype.add.call(game, { update() {} })
  assert.deepEqual(added, [], 'no empty call, which three.js reports as an error')
  const mesh = new THREE.Object3D()
  Scene3D.prototype.add.call(game, { mesh }, { update() {} })
  assert.deepEqual(added, [[mesh]])
})

test('what the choice added is drawn once, its shaders compiled first, before play, and not once the game has ended', async() => {
  const steps = []
  const ready = ended => Scene3D.prototype.readyFirstFrame.call({
    ui: { ended }, webglRenderer: { compileAsync: async() => steps.push('compile') }, render: () => steps.push('draw'),
  })
  await ready(false)
  assert.deepEqual(steps, ['compile', 'draw'])
  steps.length = 0
  await ready(true)
  assert.deepEqual(steps, ['compile'])
})
