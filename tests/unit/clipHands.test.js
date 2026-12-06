import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdir } from 'node:fs/promises'
import { carriesOf, clipHands, misfits } from '/core3d/actor/characters/clipHands.js'
import { sourceOf } from '/core3d/actor/characters/madeClips.js'
import armedWith, { bareHandClips } from '/core3d/actor/characters/armedWith.js'
import * as weapons from '/core3d/actor/weaponModels.js'

const folder = 'core3d/actor/derived/ww2'

/** Every 3D character the games and the catalogue are made of, by its module and name. */
async function characters() {
  const found = []
  for (const file of (await readdir(folder)).filter(name => name.endsWith('.js'))) {
    const module = await import(`/${folder}/${file}`)
    for (const [name, value] of Object.entries(module)) {
      const description = value?.animDict ? value : value?.description
      if (description?.animDict && description.model) found.push([`${file} ${name}`, description])
    }
  }
  return found
}

test('every 3D character stands, moves and fires by clips that fit what it holds', async() => {
  const wrong = (await characters()).map(([name, description]) => [name, misfits(description)])
    .filter(([, states]) => states.length)
  assert.deepEqual(wrong, [])
})

test('every machine gunner crouches as he fires crouched, so he does not drop as he fires', async() => {
  const wrong = (await characters()).filter(([, description]) => carriesOf(description).includes('machineGun'))
    .filter(([, { animDict }]) => sourceOf(animDict.crouch) !== animDict.crouchAttack)
    .map(([name, { animDict }]) => [name, animDict.crouch])
  assert.deepEqual(wrong, [])
})

test('a machine gun brings its stance, walk, run and two bursts, standing and crouched, his crouch aiming it, and brings its firearm and sound', async() => {
  const { description: rifleman } = await import('/core3d/actor/derived/ww2/Partisan.js')
  const gunner = armedWith(rifleman, weapons.mg34)
  assert.deepEqual([gunner.animDict.idle, gunner.animDict.walk, gunner.animDict.attack, gunner.animDict.crouchAttack],
    ['Machine Gun Idle', 'Machine Gun Walk', 'Machine Gun Burst', 'Crouch Rapid Fire'])
  assert.equal(gunner.model.animDict.crouchAttack, 'Crouch Rapid Fire')
  assert.equal(gunner.animDict.crouch, 'Crouch Aim')
  assert.equal(gunner.model.animDict.crouch, 'Crouch Aim')
  assert.equal(gunner.twoHandedWeapon, weapons.mg34)
  assert.equal(gunner.firearm, 'mg34')
  assert.equal(gunner.attackSound, 'rifle-burst.mp3')
  // what is his own, his hit and fall, stays
  assert.deepEqual([gunner.animDict.hit, gunner.animDict.dead], [rifleman.animDict.hit, rifleman.animDict.dead])
  assert.deepEqual(misfits(gunner), [])
})

test('a submachine gun is carried as a rifle, but fires bursts by its own firearm and sound', async() => {
  const { description: rifleman } = await import('/core3d/actor/derived/ww2/Partisan.js')
  const armed = armedWith(rifleman, weapons.mp40)
  assert.deepEqual(armed.animDict, rifleman.animDict)
  assert.equal(armed.firearm, 'mp40')
  assert.equal(armed.attackSound, 'rifle-burst.mp3')
  assert.equal(armed.twoHandedWeapon, weapons.mp40)
  // a rifle, whose make is the army's, fires as the character's own
  assert.equal(armedWith(rifleman, weapons.rifle).firearm, rifleman.firearm)
})

test('one armed already, given another gun, stands, moves and fires as his own with it, not as with the first', async() => {
  const { description: rifleman } = await import('/core3d/actor/derived/ww2/Partisan.js')
  const rearmed = armedWith(armedWith(rifleman, weapons.mg42), weapons.rifle)
  assert.deepEqual(rearmed.animDict, rifleman.animDict)
  assert.deepEqual(rearmed.model.animDict, rifleman.model.animDict)
  assert.equal(rearmed.firearm, rifleman.firearm)
  assert.equal(rearmed.twoHandedWeapon, weapons.rifle)
  const { mira } = await import('/core3d/actor/derived/ww2/PartisanWomen.js')
  assert.equal(mira.description.animDict.attack, 'Woman Idle Burst', 'she fires her MP40 as she stands with it')
  assert.equal(armedWith(mira.description, weapons.rifle).animDict.attack, 'Firing Rifle', 'and a rifle as a rifle')
})

test('with bare hands a character stands, walks and runs with nothing in its hands', () => {
  assert.deepEqual(misfits({ animDict: bareHandClips }), [])
})

test('every weapon a character holds says which clips fit it', () => {
  const holds = new Set(Object.values(clipHands))
  for (const [name, weapon] of Object.entries(weapons)) {
    assert.ok(weapon.carries?.length, name)
    assert.ok(weapon.carries.every(hold => holds.has(hold)), name)
  }
})

test('a fighter at his post fires crouched by the clip his gun brings, else a rifleman\'s', async() => {
  const { crouchAttackOf, infantryWeapons } = await import('/core3d/actor/derived/ww2/partisanLooks.js')
  assert.deepEqual(Object.values(infantryWeapons).map(crouchAttackOf),
    ['Fire Rifle Crouch', 'Fire Rifle Crouch', 'Crouch Rapid Fire', 'Fire Rifle Crouch'])
})

test('a pistol is held in the right hand alone, the long gun put down, and where his own clips do not fit it he stands and walks as with bare hands', async() => {
  const { description: rifleman } = await import('/core3d/actor/derived/ww2/Partisan.js')
  const armed = armedWith(rifleman, weapons.luger)
  assert.equal(armed.rightHandWeapon, weapons.luger)
  assert.equal(armed.twoHandedWeapon, undefined)
  assert.equal(armed.firearm, 'luger')
  assert.deepEqual([armed.animDict.idle, armed.animDict.walk, armed.animDict.run, armed.animDict.attack],
    [bareHandClips.idle, bareHandClips.walk, 'Pistol Run', 'Shooting'])
  assert.deepEqual(misfits(armed), [])
  const rearmed = armedWith(armed, weapons.rifle)
  assert.deepEqual(rearmed.animDict, rifleman.animDict)
  assert.equal(rearmed.twoHandedWeapon, weapons.rifle)
  assert.equal(rearmed.rightHandWeapon, undefined)
  // one whose own clips fit it keeps them
  const { description: officer } = await import('/core3d/actor/derived/ww2/NaziOfficer.js')
  assert.deepEqual([officer.animDict.idle, officer.animDict.walk], ['Dwarf Idle', 'Pistol Walk'])
})

test('one without clips of his own for a long gun carries it as a rifleman', async() => {
  const { gunner } = await import('/core3d/actor/derived/ww2/GermanMachineGunner.js')
  const { description: officer } = await import('/core3d/actor/derived/ww2/NaziOfficer.js')
  for (const holder of [gunner, officer]) {
    const armed = armedWith(holder, weapons.mosinNagant)
    assert.deepEqual(misfits(armed), [])
    assert.ok(['idle', 'walk', 'run', 'attack', 'crouch', 'crouchAttack'].every(state => armed.animDict[state]))
    assert.equal(armed.firearm, 'mosinNagant')
  }
})
