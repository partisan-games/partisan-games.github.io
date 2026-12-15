import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from './helpers/dom.js'

// a game dresses a character only in a look of the look book, so its module gives a body and no clothes of its own
test('the module of a character of the look book gives no dress, so a game wears only a look of the book', async() => {
  const names = ['Partisan', 'PartisanAim', 'PartisanLowpoly', 'SovietPartisan', 'ResistanceFighter', 'NaziOfficer', 'SSSoldier',
    'GermanSoldier', 'GermanLowpoly', 'GermanMachineGunner', 'GermanMachineGunnerMG34', 'GermanFlameThrower', 'ChetnikSubara',
    'NaziAgent', 'Peko']
  for (const name of names) {
    const { description, grenadier } = await import(`/core3d/actor/derived/ww2/${name}.js`)
    assert.equal(description.dress, undefined, name)
    assert.equal(grenadier?.dress, undefined, `${name}'s grenadier`)
  }
  const { commander, marshalLowpolyModule } = await import('/core3d/actor/derived/ww2/Tito.js')
  assert.equal(marshalLowpolyModule.description.dress, undefined, 'Tito')
  assert.equal(commander.dress, undefined, 'Tito as commander')
})

test('a bomber with looks of its own flies in the first, and its catalogue story shows it first', async() => {
  createPageElements()
  const { aircraft } = await import('/catalog/stories/objects3d.js')
  for (const name of ['Liberator', 'Mitchell']) {
    const module = await import(`/core3d/aircraft/derived/${name}.js`)
    const story = aircraft.find(({ looks }) => looks === module.looks)
    assert.ok(story, `${name}'s story shows its own looks`)
    assert.equal(typeof module.paint, 'function')
  }
})
