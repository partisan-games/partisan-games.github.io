import { before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from './helpers/dom.js'

let stories, addressByIds
before(async() => {
  createPageElements()
  ;({ soldiers: stories } = await import('/catalog/stories/otpisani.js'))
  ;({ addressByIds } = await import('./helpers/catalogAddress.js'))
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
