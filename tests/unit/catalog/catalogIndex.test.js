import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'

test('the catalogue index lists every story as catalog/stories gives it (npm run catalog-index)', async() => {
  createPageElements()
  const { default: kinds } = await import('/catalog/stories/index.js')
  const { buildStoryIndex } = await import('/scripts/catalogIndex.js')
  const { default: written } = await import('/catalog/storyIndex.json', { with: { type: 'json' } })
  assert.deepEqual(written, JSON.parse(JSON.stringify(await buildStoryIndex(kinds))))
})
