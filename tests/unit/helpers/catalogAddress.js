import { addressOf, slug } from '/catalog/catalog.js'

/**
 * The catalogue address of the story named by ids, `kind/story/look/weapon`, as a test names it whatever the names
 * the address is made of; a look and a weapon follow by their names, as an older link names them.
 */
export function addressByIds(kinds, path) {
  const [kindId, storyId, lookId, weaponId] = path.split('/')
  const kind = kinds.find(({ id }) => id === kindId)
  const story = kind?.stories.find(({ id }) => id === storyId)
  if (!story) throw new Error(`No story ${path}`)
  const look = lookId && story.looks?.find(({ id }) => id === lookId)
  const weapon = weaponId && story.weapons?.find(({ id }) => id === weaponId)
  if (lookId && !look) throw new Error(`No look ${path}`)
  if (weaponId && !weapon) throw new Error(`No weapon ${path}`)
  return [addressOf(kind, story), ...[look?.name, weapon?.name].filter(Boolean).map(slug)].join('/')
}
