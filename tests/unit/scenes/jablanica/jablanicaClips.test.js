import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../../helpers/dom.js'

test('the women at the posts of Jablanica load without their own clips, which they never play', async() => {
  createPageElements()
  const { models, positions } = await import('/scenes/jablanica/positions.js')
  const women = models.filter(({ file }) => file?.includes('woman-'))
  assert.equal(women.length, 3)
  for (const model of women) assert.deepEqual(model.animDict, {})
  // each one at her post is the very model that loads
  const keyOf = model => JSON.stringify(model)
  const atPosts = positions.flatMap(({ fighters }) => fighters).filter(({ model }) => model.file?.includes('woman-'))
  assert.deepEqual(atPosts.map(({ model }) => keyOf(model)).sort(), women.map(keyOf).sort())
})
