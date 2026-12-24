import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Box3 } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

test('the dry stone walls of the JOD set load at their real size, standing on the ground at their middle', async t => {
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { requestModels } = await import('/core3d/assets/models.js')
  const { default: StoneWalls, stoneWalls, models } = await import('/core3d/actor/buildings/StoneWalls.js')
  await requestModels(models)
  for (const kind of Object.keys(stoneWalls)) {
    const { mesh } = new StoneWalls(kind)
    const box = new Box3().setFromObject(mesh)
    const height = box.max.y - box.min.y
    assert.ok(height > .7 && height < .9, `${kind} is ${height.toFixed(2)} m high`)
    assert.ok(Math.abs(box.min.y) < .01, `${kind} stands on the ground`)
    assert.ok(Math.abs(box.min.x + box.max.x) < .02 && Math.abs(box.min.z + box.max.z) < .02, `${kind} is centred`)
  }
})
