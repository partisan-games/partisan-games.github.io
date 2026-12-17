import { before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'

let stories, addressByIds
before(async() => {
  createPageElements()
  ;({ soldiers: stories } = await import('/catalog/stories/belgrade.js'))
  ;({ addressByIds } = await import('../helpers/catalogAddress.js'))
})

test('enemy roles remain individually selectable while each role owns its view choices', async() => {
  const { findStory } = await import('/catalog/catalog.js')
  const ids = ['otpisani-strelac', 'otpisani-strazar', 'otpisani-automatar', 'otpisani-mitraljezac']
  const selected = ids.map(id => stories.find(story => story.id === id))
  assert.ok(selected.every(Boolean))
  assert.equal(new Set(selected).size, ids.length)
  const kinds = [{ id: 'vojnici', stories }]
  for (const story of selected) {
    assert.equal(findStory(kinds, addressByIds(kinds, `vojnici/${story.id}`)).story, story)
    for (const look of story.looks ?? []) {
      const found = findStory(kinds, addressByIds(kinds, `vojnici/${story.id}/${look.id}`))
      assert.equal(found.story, story)
      assert.equal(found.look, look)
    }
  }
})

test('every front atlas of Neretva and Belgrade is ready for the shared view: a box, an aim, a muzzle and a walk', async() => {
  const { germanTrenchViews } = await import('/core/actor/soldiers/frontStandingArt.js')
  const { advanceGunnerViews } = await import('/core/actor/advanceArt.js')
  const { chetnikRiflemanViews } = await import('/core/actor/soldiers/cetnikArt.js')
  const { riflemanViews, sentryViews, submachineViews, coveredGunnerViews } = await import('/core/actor/soldiers/frontEnemyArt.js')
  for (const views of [germanTrenchViews, advanceGunnerViews, chetnikRiflemanViews, riflemanViews, sentryViews, submachineViews,
    coveredGunnerViews]) {
    const { front } = views
    const [left, top, right, bottom] = front.bounds
    assert.ok(left < front.anchor.x && front.anchor.x < right && top < bottom, front.src)
    assert.equal(bottom, front.anchor.y, `${front.src} stands on the bottom of his box`)
    assert.ok(front.clips.aim && front.clips.attack.muzzle, front.src)
    assert.ok([front, ...front.parts ?? []].some(part => part.clips.walk), front.src)
  }
})
