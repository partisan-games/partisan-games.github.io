import { selectedUniform } from './uniformStats.js'
import Stage2D from './Stage2D.js'
import scales from './scales.js'

// Flat art can need a 3D stage (billboards); its renderer does not define its art dimension.
export const dimensionOf = story => story.dimension ?? (!story.stage || story.stage === Stage2D ? '2d' : '3d')

export const soldierPreviewScale = (kind, story) =>
  kind.id === 'vojnici' && dimensionOf(story) === '2d' ? scales.soldierPreview : undefined

/**
 * The story at `address`, `kind/story/look/weapon`, with its look and, for a story whose weapons are chosen apart from
 * its looks, its weapon; an old address of a look leads to it too.
 */
export function findStory(kinds, address) {
  const [kindId, storyId, selection, weaponId] = address.split('/')
  const kind = kinds.find(({ id }) => id === kindId) ?? kinds[0]
  const path = [storyId, selection].filter(Boolean).join('/')
  const withWeapon = found => ({ ...found,
    weapon: found.story.weapons?.find(({ id }) => id === weaponId) ?? found.look?.weapon ?? found.story.weapons?.[0] })
  for (const story of kind.stories) {
    const look = story.looks?.find(look => look.aliases?.includes(path))
    if (look) return withWeapon({ kind, story, look })
    const weapon = story.weapons?.find(weapon => weapon.aliases?.includes(path))
    if (weapon) return { kind, story, look: story.looks[0], weapon }
    if (story.aliases?.includes(path)) return withWeapon({ kind, story, look: story.looks?.[0] })
  }
  const story = kind.stories.find(({ id }) => id === storyId) ?? kind.stories[0]
  return withWeapon({ kind, story, look: story.looks?.find(({ id }) => id === selection) ?? story.looks?.[0] })
}

const normalize = text => text.toLocaleLowerCase('sr-Latn').normalize('NFD').replace(/\p{Diacritic}/gu, '').replaceAll('đ', 'dj')

/** The views of 2D soldiers and planes, each a pool that every game of that view can use (owner, 2026-11-29). */
const views = { side: 'Bočno', front: 'Spreda', top: 'Odozgo' }

/** Partisans and multi-view soldiers sit directly in their army; other single-view art sits under its view. */
export function groupOf(kind, story) {
  const group = armyGroupOf(kind, story)
  if (group[0] === 'Vojnici' && group[1] === 'Partizani') return group
  if (story.artViews && dimensionOf(story) === '2d') return group
  return story.view && dimensionOf(story) === '2d' ? [...group, views[story.view]] : group
}

/** The faction of each army a uniform names, which the catalogue groups soldiers by. */
const factions = { Partizani: 'Partizani', Četnici: 'Četnici', 'Italijanska vojska': 'Italijani', 'Nemačka kopnena vojska': 'Nemci',
  'Nemačka vojska': 'Nemci', SS: 'Nemci', 'Waffen-SS': 'Nemci' }

/** A soldier sits in the faction of the army his uniform names; one with no such uniform says his own `catalogGroup`. */
function armyGroupOf(kind, story) {
  if (story.catalogGroup) return story.catalogGroup
  if (kind.id === 'drugi-svetski-rat-3d' || kind.id === 'vojnici') {
    const army = factions[selectedUniform(story, story.looks?.[0])?.army]
    // every soldier belongs to a known army (owner, 2026-11-29)
    if (!army) throw new Error(`The soldier ${story.id} has no army: give it a uniform of one or a catalogGroup`)
    return ['Vojnici', army]
  }
  return [{ 'letelice-3d': 'Letelice', 'artiljerija-3d': 'Artiljerija' }[kind.id] ?? kind.title]
}

/** Navigation owns its disclosure state; stage resets never rebuild this tree. */
export function createCatalog(root, kinds, storage) {
  const storageKey = 'catalog.groups'
  let preferences = storage
  let saved = {}
  try {
    preferences ??= window.localStorage
    saved = JSON.parse(preferences.getItem(storageKey) ?? '{}') ?? {}
    if (typeof saved !== 'object' || Array.isArray(saved)) saved = {}
  } catch { /* Storage may be disabled. */ }
  const search = document.createElement('input')
  search.type = 'search'
  search.placeholder = 'Pretraži aktere'
  search.setAttribute('aria-label', 'Pretraži aktere')
  const empty = document.createElement('p')
  empty.textContent = 'Nema pronađenih aktera.'
  empty.hidden = true
  const tree = document.createElement('div')
  root.append(search, tree, empty)
  const groups = new Map(), entries = []
  const persist = () => {
    try {
      preferences.setItem(storageKey, JSON.stringify(saved))
    } catch { /* Navigation also works without storage. */ }
  }
  for (const kind of kinds) for (const story of kind.stories) {
    const path = [dimensionOf(story).toUpperCase(), ...groupOf(kind, story)]
    let parent = tree
    const ancestors = []
    path.forEach((title, index) => {
      const key = path.slice(0, index + 1).join('/')
      let group = groups.get(key)
      if (!group) {
        group = document.createElement('details')
        const summary = document.createElement('summary')
        summary.textContent = title
        group.append(summary)
        group.open = saved[key] === true
        group.addEventListener('toggle', () => {
          if (search.value.trim() || group.open === (saved[key] === true)) return
          saved[key] = group.open
          persist()
        })
        parent.append(group)
        groups.set(key, group)
      }
      ancestors.push(group)
      parent = group
    })
    const link = document.createElement('a')
    link.href = `#${kind.id}/${story.id}`
    link.textContent = story.name
    link.setAttribute('aria-current', 'false')
    if (story.artViews) parent.insertBefore(link, parent.querySelector(':scope > details'))
    else parent.append(link)
    entries.push({ link, ancestors, text: normalize([...path, story.name, story.game, ...(story.looks ?? []).map(look => look.name)].join(' ')) })
  }
  for (const [key, group] of groups) {
    if (!key.endsWith('/Vojnici')) continue
    // soldiers come first in 2D and in 3D, before vehicles (owner, 2026-11-30)
    groups.get(key.slice(0, key.indexOf('/'))).firstElementChild.after(group)
    const partisans = groups.get(key + '/Partizani')
    const germans = groups.get(key + '/Nemci')
    if (partisans) group.firstElementChild.after(partisans)
    if (germans) (partisans ?? group.firstElementChild).after(germans)
  }
  // Only the first two group levels fold, regardless of their contents.
  for (const [key, group] of groups) {
    if (key.split('/').length <= 2) continue
    const section = document.createElement('section')
    const heading = document.createElement('h3')
    heading.textContent = group.firstElementChild.textContent
    section.append(heading, ...[...group.children].slice(1))
    group.replaceWith(section)
    groups.set(key, section)
    for (const entry of entries) entry.ancestors = entry.ancestors.filter(ancestor => ancestor !== group)
  }
  const filter = () => {
    const query = normalize(search.value.trim()).split(/\s+/).filter(Boolean)
    for (const { link, text } of entries) link.hidden = !query.every(word => text.includes(word))
    for (const [key, group] of [...groups].reverse()) {
      group.hidden = ![...group.querySelectorAll('a')].some(link => !link.hidden)
      if (group.tagName === 'DETAILS') group.open = query.length ? !group.hidden : saved[key] === true
    }
    empty.hidden = entries.some(({ link }) => !link.hidden)
  }
  search.addEventListener('input', filter)
  return {
    select(kind, story) {
      const address = `#${kind.id}/${story.id}`
      for (const { link, ancestors } of entries) {
        const selected = link.getAttribute('href') === address
        const changed = selected && link.getAttribute('aria-current') !== 'true'
        link.setAttribute('aria-current', String(selected))
        if (!changed) continue
        for (const group of ancestors) group.open = true
        if (!link.hidden) link.scrollIntoView?.({ block: 'nearest' })
      }
    },
  }
}
