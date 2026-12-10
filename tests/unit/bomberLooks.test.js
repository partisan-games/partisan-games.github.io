import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { BoxGeometry, Group, LinearFilter, Mesh, MeshStandardMaterial, NearestFilter, Texture, TextureLoader } from 'three'
import { do17Looks, mitchellLooks } from '/core3d/actor/aircraft/bomberLooks.js'

const scope = { add() {} }

function plane(...names) {
  const mesh = new Group()
  for (const name of names) {
    const map = new Texture()
    map.magFilter = LinearFilter
    mesh.add(new Mesh(new BoxGeometry(), new MeshStandardMaterial({ name, map })))
  }
  return mesh
}

test('the Do 17 takes its one pixel art, drawn sharp, and gives its pictures back', async t => {
  t.mock.method(TextureLoader.prototype, 'loadAsync', async url => Object.assign(new Texture(), { url }))
  const mesh = plane('kr20-FACES', 'Line12-FACES')
  const originals = mesh.children.map(part => part.material)
  const setLook = await do17Looks(mesh, scope)
  setLook(true)
  assert.match(mesh.children[0].material.map.url, /dornier-do-17\/pixel-art\/wing-left\.webp$/)
  assert.equal(mesh.children[0].material.map.magFilter, NearestFilter)
  assert.equal(mesh.children[1].material, originals[1], 'a white speck keeps its material')
  setLook(false)
  assert.deepEqual(mesh.children.map(part => part.material), originals)
  for (const name of ['wing-left', 'fuselage', 'propeller', 'box'])
    assert.ok(existsSync(new URL(`../../assets/models/aircraft/dornier-do-17/pixel-art/${name}.webp`, import.meta.url)), name)
})

test('the B-25 still takes its pixel art, drawn sharp', async t => {
  const urls = []
  t.mock.method(TextureLoader.prototype, 'loadAsync', async url => (urls.push(url), new Texture()))
  const mesh = plane('NOS-FACES')
  const setLook = await mitchellLooks(mesh, scope)
  setLook(true)
  assert.match(urls[0], /north-american-b-25-mitchell\/pixel-art\/nose\.webp$/)
  assert.equal(mesh.children[0].material.map.magFilter, NearestFilter)
})
