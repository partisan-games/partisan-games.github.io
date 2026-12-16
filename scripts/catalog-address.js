// The owner's catalogue link of every story whose name holds the given text: the lasting one, as data saves it, and the
// full one where they differ, as addressOf and lastingAddressOf of catalog/catalog.js make them.
// Usage: npm run catalog-address -- <part of a name>
import { createPageElements } from '../tests/unit/helpers/dom.js'

const wanted = process.argv.slice(2).join(' ').toLocaleLowerCase('sr-Latn')
createPageElements()
const { default: kinds } = await import('/catalog/stories/index.js')
const { addressOf, lastingAddressOf } = await import('/catalog/catalog.js')
const link = address => `http://localhost:8080/pages/catalog.html#${address}`
for (const kind of kinds) for (const story of kind.stories)
  if (story.name.toLocaleLowerCase('sr-Latn').includes(wanted)) {
    const lasting = lastingAddressOf(kinds, kind, story), full = addressOf(kind, story)
    console.log(`${story.name}: ${link(lasting)}${full === lasting ? '' : ` (${link(full)})`}`)
  }
