import { test } from 'node:test'
import assert from 'node:assert/strict'
import { italianBranches, italianFaces, italianKits, italianSoldier, italianWeapons } from
  '/core3d/actor/derived/ww2/italianLooks.js'
import { murgeInfantry, murgeMachineGunner } from '/core/actor/soldiers/uniforms.js'

test('an Italian soldier is his face, kit, branch and gun, each chosen on its own', () => {
  const soldier = italianSoldier({ face: italianFaces[3], kits: [italianKits.blanket], branch: italianBranches.machineGuns,
    weapon: italianWeapons.mp40 })
  assert.equal(soldier.portrait, 3)
  assert.equal(soldier.weapon, italianWeapons.mp40)
  assert.equal(soldier.firearm, 'mab38')
  assert.equal(soldier.uniform.unit, murgeMachineGunner.unit, 'his branch names his unit')
  assert.equal(italianSoldier().uniform.unit, murgeInfantry.unit)
})

test('all Italian soldiers wear their uniform in one colour, whoever they are', () => {
  const clothes = look => Object.entries(look.outfit).filter(([name]) => !/Hands/.test(name))
  const first = clothes(italianSoldier())
  for (const face of italianFaces) for (const branch of Object.values(italianBranches))
    assert.deepEqual(clothes(italianSoldier({ face, branch })), first)
})
