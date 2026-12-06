import { test } from 'node:test'
import assert from 'node:assert/strict'
import facesInTurn from '/core3d/actor/characters/facesInTurn.js'

test('men of one model wear all its faces before one comes again, each model counted apart, others as they are', () => {
  const rifleman = { name: 'rifleman' }, gunner = { name: 'gunner' }, officer = { name: 'officer' }
  const faced = facesInTurn(new Map([[rifleman, ['a', 'b', 'c']], [gunner, ['x', 'y']]]))
  const worn = [rifleman, gunner, rifleman, officer, rifleman, gunner, rifleman, gunner].map(faced)
  assert.deepEqual(worn.filter(man => man.name === 'rifleman').map(man => man.dress), ['a', 'b', 'c', 'a'])
  assert.deepEqual(worn.filter(man => man.name === 'gunner').map(man => man.dress), ['x', 'y', 'x'])
  assert.equal(worn[3], officer)
  assert.equal(rifleman.dress, undefined, 'the description itself stays undressed')
})

test('the SS rifleman has four faces and the SS gunner three in the games, the first of each as he looks by default', async() => {
  const { default: rifleman, ssRiflemanDresses } = await import('/core3d/actor/derived/ww2/ssRiflemanLook.js')
  const { default: gunner, ssGunnerDresses } = await import('/core3d/actor/derived/ww2/ssGunnerLook.js')
  for (const [own, dresses, count] of [[rifleman, ssRiflemanDresses, 4], [gunner, ssGunnerDresses, 3]]) {
    assert.equal(new Set(dresses).size, count)
    assert.equal(dresses[0], own)
  }
})

test('the German rifleman has two faces in the games, his own with hair first', async() => {
  const { dress, dressesOfRiflemen } = await import('/core3d/actor/derived/ww2/GermanSoldier.js')
  assert.equal(new Set(dressesOfRiflemen).size, 2)
  assert.equal(dressesOfRiflemen[0], dress)
})
