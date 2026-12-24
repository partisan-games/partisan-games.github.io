import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BufferGeometry, Group, Mesh, MeshPhongMaterial, Texture, TextureLoader } from 'three'
import facePatch from '/core3d/actor/characters/facePatch.js'
import { faceSequence, figureOf, lookBook } from '/core3d/actor/looks/lookBook.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'

test('face patches share the atlas and shader, preserve the body and compose with its existing shader', t => {
  const requests = []
  t.mock.method(TextureLoader.prototype, 'load', url => {
    requests.push(url)
    return new Texture({ src: url })
  })
  const map = new Texture(), geometry = new BufferGeometry()
  const skin = new MeshPhongMaterial({ name: 'skin', map }), coat = new MeshPhongMaterial({ name: 'coat', map })
  skin.onBeforeCompile = shader => {
    shader.uniforms.originalUniform = { value: 7 }
  }
  const group = new Group().add(Object.assign(new Mesh(geometry, [skin, coat]), { isSkinnedMesh: true }))
  const young = facePatch({ file: 'test-faces/young.webp', materials: ['skin'], rect: [100, 60, 120, 140] })
  const mature = facePatch({ file: 'test-faces/mature.webp', materials: ['skin'], rect: [100, 60, 120, 140] })
  assert.equal(requests.length, 0, 'unselected faces load nothing')
  young(group)
  const first = group.children[0].material[0]
  const shader = { uniforms: {}, fragmentShader: '#include <map_fragment>', vertexShader: '#include <begin_vertex>' }
  first.onBeforeCompile(shader)
  assert.equal(shader.uniforms.originalUniform.value, 7)
  assert.ok(shader.fragmentShader.includes('fract(vMapUv)'), 'repeated UV tiles of the suit resolve to the same face')
  assert.ok(shader.fragmentShader.includes('vPartisanFaceLevel > 0.0'), 'head-only masks protect overlapping body UVs')
  mature(group)
  const second = group.children[0].material[0]
  assert.notEqual(first, second)
  assert.equal(first.map, map)
  assert.equal(second.map, map)
  assert.equal(first.customProgramCacheKey(), second.customProgramCacheKey())
  assert.equal(group.children[0].material[1], coat)
  assert.equal(group.children[0].geometry, geometry)
  young(group)
  assert.equal(group.children[0].material[0], first, 'switching back reuses its material without stacking face shaders')
  assert.equal(requests.length, 2)
})

test('every active comrade has at least two faces and repeats only after all faces across outfits', () => {
  for (const character of ['worker', 'koca', 'nikoletina', 'danica', 'mira']) {
    const faces = lookBook[character].options.find(({ id }) => id === 'face').choices
    assert.ok(faces.length >= 2, character)
    const next = faceSequence(), { looks } = lookBook[character]
    for (let i = 0; i < faces.length * 2; i++) {
      const look = looks[i % looks.length]
      assert.equal(next(character, look.id), figureOf(character, look.id, { face: faces[i % faces.length].id }), character)
    }
    assert.equal(next(character, looks[0].id, { face: faces[0].id }), figureOf(character, looks[0].id, { face: faces[0].id }))
  }
})

test('the workers at Jablanica posts show distinct faces before any is repeated', async() => {
  const { positions } = await import('/scenes/jablanica/positions.js')
  const workers = positions.flatMap(({ fighters }) => fighters).filter(({ model }) => model.file === 'resistance-fighter/model.fbx')
  const faces = workers.map(look => look.pixelMaps['mat_12-27374460.jpg'])
  assert.ok(faces.length >= 3)
  assert.equal(new Set(faces).size, faces.length)
})

test('a woman keeps her selected face over every outfit, including the suit with a shared head atlas', t => {
  const loaded = []
  t.mock.method(TextureLoader.prototype, 'load', url => {
    loaded.push(url)
    return new Texture({ src: url })
  })
  for (const [character, head, coat] of [
    ['danica', 'Material__01', 'Material__02'],
    ['mira', 'Model001_Material007__Alyssa_Ashcroft.png', 'Model001_Material009__Alyssa_Ashcroft_2.png'],
  ]) {
    let sharedFace
    for (const { id } of lookBook[character].looks) {
      const look = figureOf(character, id, { face: 'zrelije' })
      const mesh = Object.assign(new Mesh(new BufferGeometry(), [head, coat].map(name => new MeshPhongMaterial({ name, map: new Texture() }))),
        { isSkinnedMesh: true })
      dressFighter(mesh, look.outfit)
      look.dress?.(mesh)
      const skin = mesh.material.find(m => m.name === head)
      const jacket = mesh.material.find(m => m.name === coat)
      assert.ok(skin.userData.facePatch.endsWith('/mature.webp'))
      assert.ok(jacket.map.image.src.includes(id), 'face selection retains the selected clothing')
      if (!sharedFace) sharedFace = skin.uniforms.partisanFace.value
      assert.equal(skin.uniforms.partisanFace.value, sharedFace)
    }
  }
  assert.equal(loaded.filter(path => path.endsWith('/faces/mature.webp')).length, 2, 'one face picture per body across its outfits')
})
