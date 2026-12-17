// Writes catalog/storyIndex.json, the catalogue's list without its stories' code, from catalog/stories/index.js; a unit
// test fails while it is out of date. Usage: npm run catalog-index
import { writeFile } from 'node:fs/promises'
import { createPageElements } from '../tests/unit/helpers/dom.js'

createPageElements()
const { default: kinds } = await import('/catalog/stories/index.js')
const { buildStoryIndex } = await import('/scripts/catalogIndex.js')
await writeFile('catalog/storyIndex.json', JSON.stringify(await buildStoryIndex(kinds)) + '\n')
