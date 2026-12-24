import test from 'node:test'
import assert from 'node:assert/strict'
import { Color, DataTexture, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, SRGBColorSpace, Texture } from 'three'
import { pixelate } from '/core3d/assets/pixelArt.js'
import { giveMaps, hasMaps, lookName, meanColour, takeMaps } from '/catalog/untextured.js'

test('bare-only vertex paint returns when a picture is hidden and stops tinting it when restored', () => {
  const picture = new Texture()
  const material = new MeshStandardMaterial({ map: picture, vertexColors: false })
  material.userData.bareVertexColors = true
  material.userData.bare = [1, 1, 1]
  const model = new Group().add(new Mesh(undefined, material))
  for (let turn = 0; turn < 2; turn++) {
    const taken = new Map()
    takeMaps(model, taken)
    takeMaps(model, taken)
    assert.equal(material.map, null)
    assert.equal(material.vertexColors, true)
    giveMaps(taken)
    assert.equal(material.map, picture)
    assert.equal(material.vertexColors, false)
  }
})

test('only a model that wears a picture can be bared, and stays so while bare', () => {
  const plain = new Group().add(new Mesh(undefined, new MeshStandardMaterial()))
  assert.equal(hasMaps(plain, new Map()), false)
  // a one-colour model wearing markings looks the same bare: they stay on it
  plain.add(new Mesh(undefined, new MeshStandardMaterial({ name: 'Markings', map: new Texture() })))
  assert.equal(hasMaps(plain, new Map()), false)
  const pictured = new Group().add(new Mesh(undefined, new MeshStandardMaterial({ map: new Texture() })))
  const taken = new Map()
  assert.equal(hasMaps(pictured, taken), true)
  takeMaps(pictured, taken)
  assert.equal(hasMaps(pictured, taken), true)
})

test('a relief-only material can be bared and restored without changing its colour', () => {
  const relief = new Texture()
  const panel = new MeshStandardMaterial({ normalMap: relief, color: 0x556644 })
  const marks = new MeshStandardMaterial({ name: 'Markings', map: new Texture() })
  const model = new Group().add(new Mesh(undefined, [panel, marks]))
  const taken = new Map()
  for (let i = 0; i < 2; i++) {
    assert.equal(hasMaps(model, taken), true)
    takeMaps(model, taken)
    takeMaps(model, taken)
    assert.equal(panel.normalMap, null)
    assert.equal(panel.color.getHex(), 0x556644)
    assert.ok(marks.map)
    giveMaps(taken)
    assert.equal(panel.normalMap, relief)
  }
})

test('the pictures are named as the model names them, also while bare, never by its markings', () => {
  const markings = new MeshStandardMaterial({ name: 'Markings', map: new Texture() })
  markings.userData.look = 'Krstovi'
  const model = new Group().add(new Mesh(undefined, [markings, new MeshStandardMaterial({ map: new Texture() })]))
  assert.equal(lookName(model), undefined)
  const paint = new MeshStandardMaterial({ map: new Texture() })
  paint.userData.look = 'Pixel art'
  model.add(new Mesh(undefined, paint))
  takeMaps(model, new Map())
  assert.equal(lookName(model), 'Pixel art')
})

test('a picture the game draws as pixel art is named so, also while bare', () => {
  const model = new Group().add(new Mesh(undefined, new MeshStandardMaterial({ map: pixelate(new Texture()) })))
  const taken = new Map()
  assert.equal(lookName(model, taken), 'Pixel art')
  takeMaps(model, taken)
  assert.equal(lookName(model, taken), 'Pixel art')
})

test('a model is bared of its pictures and given them back, also one a dress puts on later', () => {
  const picture = new Texture(), later = new Texture()
  const body = new MeshStandardMaterial({ map: picture }), face = new MeshStandardMaterial()
  const model = new Group().add(new Mesh(undefined, [body, face]))
  const taken = new Map()
  takeMaps(model, taken)
  assert.equal(body.map, null)
  face.map = later
  takeMaps(model, taken)
  assert.equal(face.map, null)
  giveMaps(taken)
  assert.equal(body.map, picture)
  assert.equal(face.map, later)
})

test('a white material bared shows the paint of its model, and gets its white back with its picture', () => {
  const picture = new Texture()
  const hull = new MeshStandardMaterial({ map: picture }), tyre = new MeshStandardMaterial({ map: picture, color: 0x202020 })
  const model = new Group().add(new Mesh(undefined, [hull, tyre]))
  const taken = new Map()
  takeMaps(model, taken, [.71, .62, .43])
  assert.equal(hull.color.getHexString(SRGBColorSpace), new Color().setRGB(.71, .62, .43, SRGBColorSpace).getHexString(SRGBColorSpace))
  assert.equal(tyre.color.getHex(), 0x202020)
  giveMaps(taken)
  assert.equal(hull.color.getHex(), 0xffffff)
  assert.equal(hull.map, picture)
})

test('a material with a bare colour of its own takes it, not the paint, and gets its white back', () => {
  const picture = new Texture()
  const hull = new MeshStandardMaterial({ map: picture }), tread = new MeshStandardMaterial({ map: picture })
  tread.userData.bare = [.12, .12, .11]
  const taken = new Map()
  takeMaps(new Group().add(new Mesh(undefined, [hull, tread])), taken, [.71, .62, .43])
  assert.equal(tread.color.getHexString(SRGBColorSpace), new Color().setRGB(.12, .12, .11, SRGBColorSpace).getHexString(SRGBColorSpace))
  giveMaps(taken)
  assert.equal(tread.color.getHex(), 0xffffff)
})

test('an unlit material bared is worn lit, in its colour, by each of its meshes, and given back with its picture', () => {
  const picture = new Texture()
  const painted = new MeshBasicMaterial({ map: picture }), other = new MeshStandardMaterial()
  const whole = new Mesh(undefined, painted), part = new Mesh(undefined, [other, painted])
  const model = new Group().add(whole, part)
  const taken = new Map()
  takeMaps(model, taken, [.30, .31, .20])
  takeMaps(model, taken, [.30, .31, .20])
  assert.equal(whole.material.isMeshLambertMaterial, true)
  assert.equal(part.material[1], whole.material)
  assert.equal(part.material[0], other)
  assert.equal(whole.material.color.getHexString(SRGBColorSpace), new Color().setRGB(.30, .31, .20, SRGBColorSpace).getHexString(SRGBColorSpace))
  giveMaps(taken)
  assert.equal(whole.material, painted)
  assert.equal(part.material[1], painted)
  assert.equal(painted.map, picture)
})

test('the mean colour of a picture counts each pixel by how opaque it is', () => {
  assert.deepEqual(meanColour([255, 0, 0, 255, 0, 0, 255, 0]), [1, 0, 0])
  assert.equal(meanColour([9, 9, 9, 0]), null)
})

test('a bared model keeps its markings, add-ons apart from its look', () => {
  const marks = new MeshStandardMaterial({ map: new Texture(), name: 'Markings' })
  const decal = new Mesh(undefined, marks)
  const model = new Group().add(new Mesh(undefined, new MeshStandardMaterial({ map: new Texture() })), decal)
  const taken = new Map()
  takeMaps(model, taken)
  assert.equal(decal.visible, true)
  assert.ok(marks.map)
  assert.equal(model.children[0].material.map, null)
})

test('a white material whose picture is made in code, as the Renault\'s treads, bared shows the mean colour of its pixels', () => {
  const treads = new MeshStandardMaterial({ map: new DataTexture(new Uint8Array([60, 60, 60, 255, 20, 20, 20, 255]), 2, 1) })
  takeMaps(new Group().add(new Mesh(undefined, treads)), new Map())
  assert.equal(treads.map, null)
  assert.equal(treads.color.getHexString(SRGBColorSpace), '282828')
})
