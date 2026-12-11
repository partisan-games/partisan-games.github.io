// The owner's catalogue link of every story whose name holds the given text, as addressOf of catalog/catalog.js makes it.
// Usage: npm run catalog-address -- <part of a name>
import { createPageElements } from '../tests/unit/helpers/dom.js'

const wanted = process.argv.slice(2).join(' ').toLocaleLowerCase('sr-Latn')
createPageElements()
const { default: kinds } = await import('/catalog/stories/index.js')
const { addressOf, withSubgroups } = await import('/catalog/catalog.js')
for (const kind of withSubgroups(kinds)) for (const story of kind.stories)
  if (story.name.toLocaleLowerCase('sr-Latn').includes(wanted))
    console.log(`${story.name}: http://localhost:8080/pages/catalog.html#${addressOf(kind, story)}`)
