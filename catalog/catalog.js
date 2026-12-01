import { selectedUniform } from './uniformStats.js'
import Stage2D from './Stage2D.js'
import scales from './scales.js'

// Flat art can need a 3D stage (billboards); its renderer does not define its art dimension.
export const dimensionOf = story => story.dimension ?? (!story.stage || story.stage === Stage2D ? '2d' : '3d')

export const soldierPreviewScale = (kind, story) =>
  kind.id === 'vojnici' && dimensionOf(story) === '2d' ? scales.soldierPreview : undefined

const normalize = text => text.toLocaleLowerCase('sr-Latn').normalize('NFD').replace(/\p{Diacritic}/gu, '').replaceAll('đ', 'dj')

/** A name as a part of an address: lower case, without diacritics, words joined by hyphens. */
export const slug = name => normalize(name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/**
 * The address of a story: its place in the catalogue's tree and its name, so renaming a story, its group or its look
 * changes its address (owner, 2026-11-30); a look and a weapon chosen apart from it follow by their names.
 */
export const addressOf = (kind, story, look, weapon) =>
  [dimensionOf(story), ...groupOf(kind, story), story.name, look?.name, weapon?.name].filter(Boolean).map(slug).join('/')

/** Every story by its address; two stories at one address, or two looks or weapons of one by one name, are an error. */
const addresses = new WeakMap()
function storiesByAddress(kinds) {
  if (addresses.has(kinds)) return addresses.get(kinds)
  const found = new Map()
  for (const kind of kinds) for (const story of kind.stories) {
    const address = addressOf(kind, story)
    if (found.has(address)) throw new Error(`Two stories at the catalogue address ${address}: give one another name`)
    for (const choices of [story.looks, story.weapons].filter(Boolean)) {
      const names = choices.map(({ name }) => slug(name))
      const twice = names.find((name, i) => names.indexOf(name) !== i)
      if (twice) throw new Error(`Two choices named ${twice} in ${address}: give one another name`)
    }
    found.set(address, { kind, story })
  }
  addresses.set(kinds, found)
  return found
}

/**
 * The story at `address`, with its look and, for a story whose weapons are chosen apart from its looks, its weapon;
 * an unknown address leads to the first story.
 */
export function findStory(kinds, address) {
  const parts = address.split('/')
  const stories = storiesByAddress(kinds)
  // the longest beginning of the address that names a story; what follows names its look, then its weapon
  let at = parts.length
  while (at > 0 && !stories.has(parts.slice(0, at).join('/'))) at--
  const { kind, story } = stories.get(parts.slice(0, at).join('/')) ?? { kind: kinds[0], story: kinds[0].stories[0] }
  const [lookName, weaponName] = at ? parts.slice(at) : []
  const named = (choices, name) => choices?.find(choice => slug(choice.name) === name)
  const look = named(story.looks, lookName) ?? story.looks?.[0]
  const weapon = named(story.weapons, weaponName) ?? look?.weapon ?? story.weapons?.[0]
  return { kind, story, look, weapon }
}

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
  'Nemačka vojska': 'Nemci', SS: 'Nemci', 'Waffen-SS': 'Nemci', Luftwaffe: 'Nemci' }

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
    link.href = `#${addressOf(kind, story)}`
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
      const address = `#${addressOf(kind, story)}`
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
