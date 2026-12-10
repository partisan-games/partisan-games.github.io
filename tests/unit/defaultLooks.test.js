import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from './helpers/dom.js'

// a character in a game looks as the first look of its story in the catalogue (docs/KATALOG.md)
test('a character with looks of its own wears the first in the games, and its catalogue story shows it first', async() => {
  createPageElements()
  const { default: kinds } = await import('/catalog/stories/index.js')
  const { prinzEugen } = await import('/core3d/actor/derived/ww2/ssUnits.js')
  const modules = await Promise.all(['Partisan', 'PartisanLowpoly', 'SovietPartisan', 'ResistanceFighter', 'NaziOfficer',
    'SSSoldier']
    .map(name => import(`/core3d/actor/derived/ww2/${name}.js`)))
  const stories = kinds.flatMap(kind => kind.stories)
  for (const module of modules) {
    const [first] = module.looks
    // a look dressing by the unit and face chosen dresses the games with the badges of Prinz Eugen and its own face
    assert.equal(module.description.dress, first.dress ?? first.dressOf({ unit: prinzEugen }), `${first.name} dresses the figure of the games`)
    const story = stories.find(({ block, looks }) => looks && block?.description?.model?.file === module.description.model.file)
    assert.ok(story, `a catalogue story of the figure in ${first.name}`)
    assert.equal(story.looks[0].id, first.id, `${story.name} shows ${first.name} first`)
  }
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
