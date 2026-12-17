import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { loadMotions } from '/core3d/loaders.js'

test('a motion saved in metres moves its hips in the centimetres of the shared motions, each clip named after its file', async t => {
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const [metres, centimetres] = await loadMotions(['Climbing Up Wall', 'Crouching Idle'], 'character/soldier/animations/')
  assert.deepEqual([metres.name, centimetres.name], ['Climbing Up Wall', 'Crouching Idle'])
  const hips = clip => clip.tracks.find(({ name }) => name === 'mixamorigHips.position').values[1]
  // both start with the hips of a man, standing or crouched, some 70 to 100 cm over the ground
  assert.ok(hips(metres) > 70 && hips(metres) < 110, `${hips(metres)}`)
  assert.ok(hips(centimetres) > 60 && hips(centimetres) < 140, `${hips(centimetres)}`)
})
