import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import uniformDress from '/core3d/actor/characters/uniformDress.js'
import soldierDress from '/core3d/actor/characters/soldierDress.js'

/** The geometry of a figure of three materials, a square of two triangles each. */
function figureGeometry() {
  const geometry = new THREE.BufferGeometry()
  const squares = [0, 1, 2].flatMap(x => [[x, 0], [x + 1, 0], [x + 1, 1], [x, 0], [x + 1, 1], [x, 1]].map(([px, py]) => [px, py, 0]))
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(squares.flat(), 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(Array(18).fill([0, 0, 1]).flat(), 3))
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(Array(72).fill(0), 4))
  geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(Array(18).fill([1, 0, 0, 0]).flat(), 4))
  for (const index of [0, 1, 2]) geometry.addGroup(index * 6, 6, index)
  return geometry
}

/** A figure on `geometry`, its materials a coat, an armband and skin. */
function figure(geometry) {
  const skin = new THREE.SkinnedMesh(geometry, ['coat', 'armband', 'skin'].map(name => new THREE.MeshLambertMaterial({ name })))
  const bone = new THREE.Bone()
  skin.add(bone)
  skin.bind(new THREE.Skeleton([bone]))
  const mesh = new THREE.Group()
  mesh.add(skin)
  return { mesh, skin }
}

test('a uniform dresses a figure in its pictures and badges, without the parts it has not, the same for every figure', t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', url => Object.assign(new THREE.Texture(), { name: url }))
  const dress = uniformDress({ coat: 'coat.webp' }, {
    takenOff: ['armband'],
    insignia: [{ picture: 'badge.webp', on: ['coat'], at: [.5, .5, 0], facing: [0, 0, 1], up: [0, 1, 0], width: .5, height: .5, depth: .1 }],
  })
  const geometry = figureGeometry()
  const first = figure(geometry)
  dress(first.mesh)
  assert.match(first.skin.material[0].map.name, /\/coat\.webp$/)
  assert.equal(first.skin.material[0].map.magFilter, THREE.NearestFilter)
  assert.deepEqual(first.skin.geometry.groups.map(({ materialIndex }) => materialIndex), [0, 2], 'the armband taken off')
  assert.equal(first.skin.geometry.attributes.position, geometry.attributes.position, 'its points shared')
  assert.deepEqual(geometry.groups.map(({ materialIndex }) => materialIndex), [0, 1, 2], 'the model as it was')
  assert.equal(first.mesh.children.filter(part => part.name.startsWith('insignia')).length, 1)

  const second = figure(geometry)
  dress(second.mesh)
  assert.equal(second.skin.geometry, first.skin.geometry, 'the bare geometry made once')
})

test('a soldier wears the badges of his unit at its places, the standard ones elsewhere, none where neither has one, and his face, one dress for each', t => {
  t.mock.method(THREE.TextureLoader.prototype, 'load', url => Object.assign(new THREE.Texture(), { name: url }))
  const at = x => ({ on: ['coat'], at: [x, .5, 0], facing: [0, 0, 1], up: [0, 1, 0], width: .4, height: .4, depth: .1 })
  const dressOf = soldierDress({ coat: 'coat.webp', skin: 'face.webp' }, {
    insignia: [{ place: 'collar', picture: 'runes.webp', ...at(.25) }, { place: 'sleeve', picture: 'eagle.webp', ...at(.75) },
      { place: 'cap', ...at(.5) }],
  })
  const unit = { insignia: { collar: 'odal.webp' } }
  const mountain = { insignia: { cap: 'edelweiss.webp' } }
  const face = { skin: 'second.webp' }
  const worn = dress => {
    const { mesh, skin } = figure(figureGeometry())
    dress(mesh)
    return [skin.material[2].map.name.match(/\w+\.webp$/)[0],
      ...mesh.children.flatMap(({ name }) => name.startsWith('insignia') ? [name] : [])]
  }
  assert.deepEqual(worn(dressOf({ unit })), ['face.webp', 'insignia odal.webp', 'insignia eagle.webp'])
  assert.deepEqual(worn(dressOf()), ['face.webp', 'insignia runes.webp', 'insignia eagle.webp'])
  assert.deepEqual(worn(dressOf({ unit, face })), ['second.webp', 'insignia odal.webp', 'insignia eagle.webp'])
  assert.deepEqual(worn(dressOf({ unit: mountain })), ['face.webp', 'insignia runes.webp', 'insignia eagle.webp', 'insignia edelweiss.webp'],
    'a badge only a unit has, on its place')
  assert.equal(dressOf({ unit, face }), dressOf({ unit, face }))
  assert.equal(dressOf(), dressOf())
})
