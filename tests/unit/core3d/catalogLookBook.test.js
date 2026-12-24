import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'
import { lookBook } from '/core3d/actor/looks/lookBook.js'

test('the catalogue shows the looks of every character of the look book', async() => {
  createPageElements()
  const { ww2 } = await import('/catalog/stories/characters3d.js')
  const shown = ww2.map(story => (story.looks ?? []).map(({ id }) => id).join())
  for (const [character, { looks }] of Object.entries(lookBook))
    if (looks.length > 1) assert.ok(shown.includes(looks.map(({ id }) => id).join()), character)
})
