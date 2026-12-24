import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BufferGeometry, Group, Mesh, MeshPhongMaterial, Texture, TextureLoader } from 'three'
import { workerClothDress } from '/core3d/actor/characters/workerCloth.js'
import { workerSlots } from '/core3d/actor/derived/ww2/ResistanceFighter.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'
import { figureOf, lookBook } from '/core3d/actor/looks/lookBook.js'
import { prisonerLooks } from '/core3d/actor/derived/ww2/Prisoner.js'

test('two worker outfits share their two masks while keeping independent dyes, the original face and geometry', t => {
  const requests = []
  t.mock.method(TextureLoader.prototype, 'load', url => {
    requests.push(url)
    return new Texture({ src: url, width: 256, height: 256 })
  })
  const geometry = new BufferGeometry()
  const materials = ['shirt', 'trousers', 'face'].map(slot => new MeshPhongMaterial({ name: workerSlots[slot] }))
  const first = new Group().add(new Mesh(geometry, materials))
  const second = new Group().add(new Mesh(geometry, materials))
  workerClothDress({ shirt: '#61676e', trousers: '#5b5130' })(first)
  workerClothDress({ shirt: '#a18b65', trousers: '#626351' })(second)
  const [a, b] = [first, second].map(group => group.children[0])
  assert.equal(requests.length, 2, 'a second colour loads no second set of pictures')
  assert.equal(a.geometry, geometry)
  assert.equal(b.geometry, geometry)
  for (const slot of [0, 1]) {
    assert.notEqual(a.material[slot], b.material[slot])
    assert.equal(a.material[slot].map, b.material[slot].map)
    assert.ok(!a.material[slot].uniforms.workerClothTint.value.equals(b.material[slot].uniforms.workerClothTint.value))
    const shader = { uniforms: {}, fragmentShader: '#include <map_fragment>', vertexShader: 'unchanged vertex shader' }
    a.material[slot].onBeforeCompile(shader)
    assert.equal(shader.uniforms.workerClothTint, a.material[slot].uniforms.workerClothTint)
    assert.equal(shader.vertexShader, 'unchanged vertex shader', 'dye never changes shape or animation')
  }
  assert.equal(a.material[2], materials[2])
  assert.equal(b.material[2], materials[2])
  assert.equal(a.material[0].customProgramCacheKey(), b.material[0].customProgramCacheKey(), 'one program for all colours')
  workerClothDress({ shirt: '#a18b65', trousers: '#626351' })(first)
  assert.equal(a.material[0], b.material[0], 'switching an already dyed figure reuses the new colour, without stacking shaders')
})

test('all worker looks retain shared cloth when faces and caps are selected, without fetching old cloth pictures', t => {
  const requests = []
  t.mock.method(TextureLoader.prototype, 'load', url => {
    requests.push(url)
    return new Texture({ src: url, width: 256, height: 256 })
  })
  const materials = Object.values(workerSlots).map(name => new MeshPhongMaterial({ name }))
  const geometry = new BufferGeometry()
  const faces = lookBook.worker.options.find(option => option.id === 'face').choices
  const caps = lookBook.worker.options.find(option => option.id === 'cap').choices
  let shared
  for (const { id } of lookBook.worker.looks)
    for (const face of faces) for (const cap of caps) {
      const look = figureOf('worker', id, { face: face.id, cap: cap.id })
      const group = new Group().add(new Mesh(geometry, materials))
      const textures = new Map()
      look.dress(group, textures)
      dressFighter(group, look.outfit, textures, look.hatColor)
      const [shirt, trousers, shownFace] = ['shirt', 'trousers', 'face'].map(slot =>
        group.children[0].material.find(material => material.name === workerSlots[slot]))
      assert.ok(shirt.userData.workerClothMask && trousers.userData.workerClothMask, `${id}/${face.id}/${cap.id}`)
      if (!shared) shared = [shirt.map, trousers.map]
      assert.equal(shirt.map, shared[0])
      assert.equal(trousers.map, shared[1])
      assert.equal(shownFace.map.image.src, '/assets/models/character/soldier/' + face.value.pixel)
      assert.equal(group.children[0].geometry, geometry)
    }
  assert.ok(!requests.some(url => /(?:crni|brka)-pixel-art\/(?:shirt|trousers)\.webp|brown-wool-shirt/.test(url)))
})

test('the three camp prisoners use shared cloth with separate faces and shirt colours', t => {
  t.mock.method(TextureLoader.prototype, 'load', url => new Texture({ src: url }))
  const faces = new Set(), colors = new Set(), maps = new Set()
  for (const look of prisonerLooks) {
    const mesh = new Mesh(new BufferGeometry(), Object.values(workerSlots).map(name => new MeshPhongMaterial({ name })))
    look.dress(mesh, new Map())
    const material = slot => mesh.material.find(item => item.name === workerSlots[slot])
    assert.ok(material('shirt').userData.workerClothMask)
    assert.ok(material('trousers').userData.workerClothMask)
    faces.add(material('face').map.image.src)
    colors.add(material('shirt').uniforms.workerClothTint.value.getHexString())
    maps.add(material('shirt').map)
  }
  assert.equal(faces.size, 3)
  assert.equal(colors.size, 3, 'each his own shirt: Ilija green, Petar blue, Jovan brown')
  assert.equal(maps.size, 1)
})
