import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

test('the Lancia 1ZM shows its green as its file writes it, light, not darkened or washed out, and has no open side, without changing the loaded model', async t => {
  t.mock.method(GLTFLoader.prototype, 'loadAsync', async url => {
    const bytes = await readFile('.' + decodeURI(url))
    return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')
  })
  const { requestModel, loadedModel } = await import('/core3d/assets/models.js')
  const { default: WarDebris, warDebris } = await import('/core3d/actor/buildings/WarDebris.js')
  const { model } = warDebris['lancia-1zm']
  await requestModel(model)
  const materials = mesh => {
    const found = []
    mesh.traverse(part => part.isMesh && found.push(...[].concat(part.material)))
    return found
  }
  const [loadedGreen] = materials(loadedModel(model)).filter(material => material.name === 'green')
  const shown = materials(new WarDebris('lancia-1zm').mesh)
  const [green] = shown.filter(material => material.name === 'green')
  assert.equal(green.color.getHexString(), loadedGreen.color.getHexString(), 'the colour as the file writes it')
  assert.ok(parseInt(green.color.getHexString().slice(2, 4), 16) > 0x40, `green, not near black: ${green.color.getHexString()}`)
  assert.ok(shown.every(material => material.side === THREE.DoubleSide), 'both sides drawn')
  assert.equal(loadedGreen.side, THREE.FrontSide, 'the loaded model stays as it was')
})
