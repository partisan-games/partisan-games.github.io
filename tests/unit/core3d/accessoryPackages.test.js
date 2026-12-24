import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'
import { partisanAccessories, withOwnAccessories } from '/core3d/actor/derived/ww2/accessoryPackages.js'

test('the partisan accessories are those the partisans wear, each worn its own way in place of the package\'s', async() => {
  assert.deepEqual(partisanAccessories.map(({ id }) => id), ['kapa', 'ranac', 'bomba-1', 'bomba-2', 'futrola'])
  const { milka, mira } = await import('/core3d/actor/derived/ww2/PartisanWomen.js')
  const own = withOwnAccessories(milka.accessories)
  assert.ok(milka.accessories.every(accessory => own.includes(accessory)))
  assert.equal(own.find(({ id }) => id === 'futrola'), partisanAccessories.at(-1))
  // Mira wears the package's holster itself
  assert.ok(mira.accessories.includes(partisanAccessories.at(-1)))
})

test('every partisan of the catalogue offers the partisan accessories, the package\'s where he has none of his own', async() => {
  createPageElements()
  const { ww2 } = await import('/catalog/stories/characters3d.js')
  const { groupOf } = await import('/catalog/catalog.js')
  const kind = { id: 'drugi-svetski-rat-3d', stories: ww2 }
  // Milka's low-poly body is the refugee woman's, with her pack and no arms (owner)
  const partisans = ww2.filter(story => groupOf(kind, story)[1] === 'Partizani' && story.id !== 'partizanka-milka-lowpoly-3d')
  assert.ok(partisans.length > 10)
  const ids = partisanAccessories.map(({ id }) => id)
  for (const story of partisans) {
    const offered = story.accessories ?? []
    // in the package's order, the cap and holster left out only of those whose model has its own
    assert.deepEqual(offered.map(({ id }) => id), ids.filter(id => offered.some(each => each.id === id)), story.id)
    assert.ok(ids.filter(id => !['kapa', 'futrola'].includes(id)).every(id => offered.some(each => each.id === id)), story.id)
    const own = story.block?.accessories ?? []
    for (const accessory of offered.filter(({ id }) => id !== 'kapa' && !own.some(each => each.id === id)))
      assert.ok(partisanAccessories.includes(accessory), `${story.id} ${accessory.id}`)
    // what he wears can be moved where it sits
    for (const id of ['ranac', 'bomba-1', 'bomba-2'])
      assert.ok(story.tuning.some(part => part.accessory === id), `${story.id} ${id}`)
  }
})
