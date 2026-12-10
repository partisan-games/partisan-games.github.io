import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { BoxGeometry, Group, LinearFilter, Mesh, MeshStandardMaterial, NearestFilter, Texture, TextureLoader } from 'three'
import { do17NdhLooks, mitchellLooks } from '/core3d/actor/aircraft/bomberLooks.js'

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

test('the Do 17 takes the NDH pictures of its markings as smooth as its own, and gives them back', async t => {
  const urls = []
  t.mock.method(TextureLoader.prototype, 'loadAsync', async url => (urls.push(url), new Texture()))
  const mesh = plane('kr20-FACES', 'fuz-FACES', 'Cylinder51-FACES')
  const [wing, fuselage, propeller] = mesh.children
  const originals = mesh.children.map(part => part.material)
  const setLook = await do17NdhLooks(mesh, scope)

  setLook(true)
  assert.deepEqual(urls.map(url => url.split('/models/')[1]).sort(),
    ['aircraft/dornier-do-17/ndh/fuselage.webp', 'aircraft/dornier-do-17/ndh/wing-left.webp'])
  assert.notEqual(wing.material, originals[0])
  assert.equal(wing.material.map.magFilter, LinearFilter)
  assert.notEqual(fuselage.material, originals[1])
  assert.equal(propeller.material, originals[2], 'a part without markings keeps its material')

  setLook(false)
  assert.deepEqual(mesh.children.map(part => part.material), originals)
})

test('the NDH pictures of the Do 17 are there', () => {
  for (const name of ['wing-left', 'wing-right', 'fuselage', 'fin-left', 'fin-right'])
    assert.ok(existsSync(new URL(`../../assets/models/aircraft/dornier-do-17/ndh/${name}.webp`, import.meta.url)), name)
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
