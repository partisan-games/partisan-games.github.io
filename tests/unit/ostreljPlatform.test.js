import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Box3, ImageBitmapLoader, Ray, Texture, TextureLoader, Vector3 } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import Character from '/core/gameplay/bodies/characters/Character.js'
import OstreljScene from '/scenes/ostrelj/Main.js'
import { ostrelj } from '/scenes/ostrelj/settings.js'
import { platform as stationPlatform } from '/scenes/ostrelj/world.js'
import StationFilm from '/scenes/ostrelj/StationFilm.js'

/** Real train geometry, with real boarding bodies; the decorative seats and character meshes are unnecessary here. */
async function station(t) {
  t.mock.method(TextureLoader.prototype, 'load', () => new Texture())
  t.mock.method(ImageBitmapLoader.prototype, 'load', (_url, onLoad) => {
    queueMicrotask(() => onLoad({ width: 4, height: 4 }))
    return {}
  })
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { requestModels } = await import('/core3d/assets/models.js')
  const { default: Train, modelsOf } = await import('/core3d/actor/derived/Train.js')
  await requestModels(modelsOf(ostrelj.train))
  const train = new Train(ostrelj.train)
  const scene = Object.assign(Object.create(OstreljScene.prototype), {
    train, cars: [...train.mesh.children], time: 0, fighting: false,
    fighters: {
      make: ({ x, z, groundAt }) => new Character({ x, z, groundAt, size: { height: 1.8, width: .55, length: .55 } }),
      seat() {},
    },
  })
  scene.trainMiddle = new Box3().setFromObject(train.mesh).getCenter(new Vector3()).z
  scene.placeTrain(0)
  const { mesh: platform, onPlatform } = stationPlatform(scene.floorHeight())
  scene.onPlatform = onPlatform
  platform.updateMatrixWorld(true)
  scene.boardRiders()
  return { scene, platform }
}

test('the front-side view sees the locomotive wheels without the station platform in the way', async t => {
  const { scene, platform } = await station(t)
  const engine = new Box3().setFromObject(scene.cars[0])
  const eye = new Vector3(...ostrelj.camera.shots[0][1])
  const wheel = new Vector3(engine.min.x + .2, engine.min.y + .35, engine.min.z + 1.3)
  const ray = new Ray(eye, wheel.clone().sub(eye).normalize())
  const hit = ray.intersectBox(new Box3().setFromObject(platform), new Vector3())
  assert.ok(!hit || hit.distanceTo(eye) > wheel.distanceTo(eye), 'the platform must not cover the front wheels')
})

test('all boarding starts, people, cargo and the last camera stop stay on the shortened platform', async t => {
  const { scene } = await station(t)
  const floor = scene.floorHeight()
  assert.ok(floor > .5)
  for (const { start } of scene.boarders) assert.equal(scene.onPlatform(start.x, start.z), floor)
  for (const { x, z } of ostrelj.crowd) assert.equal(scene.onPlatform(x, z), floor)
  for (const [, x, z] of ostrelj.load) assert.equal(scene.onPlatform(x, z), floor)
  const [x, y, z] = ostrelj.camera.shots.at(-1)[1]
  assert.equal(scene.onPlatform(x, z), floor)
  assert.ok(y - floor > 1.3 && y - floor < 2, 'the last shot is a standing view from the platform')

  const film = new StationFilm(scene)
  // Follow the actual boarding controller with physical character updates, through the gap to both flatcars.
  for (let frame = 0; frame < 30 * 35 && scene.boarders.some(b => !b.aboard); frame++) {
    scene.time += 1 / 30
    film.walkBoarders()
    for (const { body } of scene.boarders) body.update(1 / 30)
  }
  assert.ok(scene.boarders.every(b => b.aboard), 'every rider must reach a place aboard')
  for (const { body, place } of scene.boarders)
    assert.ok(Math.hypot(body.x - place.x, body.z - place.z) < .3, 'riders stay by their seats')
})
