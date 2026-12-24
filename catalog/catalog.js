import { selectedUniform } from './uniformStats.js'
import Stage2D from './Stage2D.js'
import scales from './scales.js'
import readiness from '/data/modelReadiness.json' with { type: 'json' }
import catalogTriangles from '/data/catalogTriangles.json' with { type: 'json' }
import { vehicleGroups, vehiclePages } from './vehicleGroups.js'

// Flat art can need a 3D stage (billboards); its renderer does not define its art dimension.
export const dimensionOf = story => story.dimension ?? (!story.stage || story.stage === Stage2D ? '2d' : '3d')

export const soldierPreviewScale = (kind, story) =>
  kind.id === 'vojnici' && dimensionOf(story) === '2d' ? scales.soldierPreview : undefined

/**
 * The box a 3D block is framed by, shared so that they compare: one for soldiers, one for every machine on the ground
 * (road vehicles, railway cars and guns), one for planes; none for the rest, too unlike in size.
 */
export function frameOf(kind, story) {
  if (dimensionOf(story) !== '3d') return
  const { frames3D: frames } = scales
  const [section] = armyGroupOf(kind, story)
  if (vehiclePages.includes(section)) return frames.machine
  return { Vojnici: frames.soldier, Vozila: frames.machine, Artiljerija: frames.machine, Avioni: frames.plane }[section]
}

const normalize = text => text.toLocaleLowerCase('sr-Latn').normalize('NFD').replace(/\p{Diacritic}/gu, '').replaceAll('đ', 'dj')

/** A name as a part of an address: lower case, without diacritics, words joined by hyphens. */
export const slug = name => normalize(name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/**
 * The address of a story: its place in the catalogue's tree and its name, so renaming a story or its group changes its
 * address (owner, 2026-11-30). Its looks and weapons have none: they are chosen on the shown story (owner).
 */
export const addressOf = (kind, story) => [dimensionOf(story), ...groupOf(kind, story), story.name].filter(Boolean).map(slug).join('/')

/**
 * The short address of a story: its dimension and name, without its groups, so a link saved in data or docs outlives a
 * renamed group (owner). It leads to the story only while no other story of its dimension has its name.
 */
export const shortAddressOf = story => [dimensionOf(story), story.name].filter(Boolean).map(slug).join('/')

/** Every story by its address, and by its short address where that is its alone; two stories at one address, or two
 * looks or weapons of one by one name, are an error. */
const addresses = new WeakMap()
function storiesByAddress(kinds) {
  if (addresses.has(kinds)) return addresses.get(kinds)
  const found = new Map(), short = new Map()
  for (const kind of kinds) for (const story of kind.stories) {
    const own = shortAddressOf(story)
    short.set(own, short.has(own) ? null : { kind, story })
    const address = addressOf(kind, story)
    if (found.has(address)) throw new Error(`Two stories at the catalogue address ${address}: give one another name`)
    for (const choices of [story.looks, story.weapons].filter(Boolean)) {
      const names = choices.map(({ name }) => slug(name))
      const twice = names.find((name, i) => names.indexOf(name) !== i)
      if (twice) throw new Error(`Two choices named ${twice} in ${address}: give one another name`)
    }
    found.set(address, { kind, story })
  }
  for (const [address, entry] of short) if (entry && !found.has(address)) found.set(address, entry)
  addresses.set(kinds, found)
  return found
}

/** The address to save in data or docs: the short one where it leads to the story alone, else the full one. */
export function lastingAddressOf(kinds, kind, story) {
  const short = shortAddressOf(story)
  return storiesByAddress(kinds).get(short)?.story === story ? short : addressOf(kind, story)
}

const retiredAddresses = new Map([
  ['3d/mg-42-lowpoly', '3d/mg-42'],
  ['3d/oruzje/mg-42-lowpoly', '3d/oruzje/mg-42'],
  ['3d/dornier-do-17-lowpoly', '3d/dornier-do-17'],
  ['3d/avioni/dornier-do-17-lowpoly', '3d/avioni/dornier-do-17'],
  ['3d/junkers-ju-86-lowpoly', '3d/junkers-ju-86'],
  ['3d/avioni/junkers-ju-86-lowpoly', '3d/avioni/junkers-ju-86'],
  ['3d/henschel-hs-123-52-a13', '3d/henschel-hs-123'],
  ['3d/avioni/henschel-hs-123-52-a13', '3d/avioni/henschel-hs-123'],
])

/**
 * The story at `address`, with its look and, for a story whose weapons are chosen apart from its looks, its weapon: the
 * first, or those an older link names after the story, whose `names` it gives too; an unknown address leads to the
 * first story.
 */
export function findStory(kinds, address) {
  const parts = (retiredAddresses.get(address) ?? address).split('/')
  const stories = storiesByAddress(kinds)
  // the longest beginning of the address that names a story; what follows names its look, then its weapon, or its
  // weapon alone if it has no looks
  let at = parts.length
  while (at > 0 && !stories.has(parts.slice(0, at).join('/'))) at--
  // with none, the first entry of the list, as it shows
  const { kind, story } = stories.get(parts.slice(0, at).join('/')) ?? placed(kinds)[0]
  const names = !at ? [] : story.looks ? parts.slice(at) : [undefined, ...parts.slice(at)]
  return { kind, story, names, ...choicesOf(story, ...names) }
}

/** The look of `story` named `lookName` in an address and its weapon named `weaponName`: the first, or the look's. */
export function choicesOf(story, lookName, weaponName) {
  const named = (choices, name) => choices?.find(choice => slug(choice.name) === name)
  const look = named(story.looks, lookName) ?? story.looks?.[0]
  return { look, weapon: named(story.weapons, weaponName) ?? look?.weapon ?? story.weapons?.[0] }
}

/** The views of 2D soldiers and planes, each a pool that every game of that view can use (owner, 2026-11-29). */
const views = { side: 'Bočno', front: 'Spreda', top: 'Odozgo' }

/** Where a story of a `subgroup` would stand apart: its dimension, section and subgroup, so that its stories count
 * together across the groups and views under them, as the trains split into locomotives and wagons. */
const subgroupKey = (story, group) => story.subgroup && [dimensionOf(story), group[0], story.subgroup].join('/')

/**
 * Partisans and multi-view soldiers sit directly in their army; other single-view art sits under its view. A story of a
 * `subgroup`, as a tank among vehicles, leaves its section for a section of its own once there are enough of them, so
 * the tree stays shallow (owner, 2026-12-03).
 */
export function groupOf(kind, story) {
  const group = viewGroupOf(kind, story)
  return kind.subgroups?.has(subgroupKey(story, group)) ? [story.subgroup, ...group.slice(1)] : group
}

/** How many stories of one subgroup a group gathers before they stand apart (owner, 2026-12-03). */
const subgroupSize = 5

/** The `kinds`, each knowing which subgroups have gathered `subgroupSize` stories, so that `groupOf` shows them. */
export function withSubgroups(kinds) {
  const counts = new Map()
  for (const kind of kinds) for (const story of kind.stories) {
    const key = subgroupKey(story, viewGroupOf(kind, story))
    if (key) counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  const subgroups = new Set([...counts].filter(([, count]) => count >= subgroupSize).map(([key]) => key))
  return kinds.map(kind => ({ ...kind, subgroups }))
}

function viewGroupOf(kind, story) {
  const group = armyGroupOf(kind, story)
  if (group[0] === 'Vojnici' && group[1] === 'Partizani') return group
  if (story.artViews && dimensionOf(story) === '2d') return group
  return story.view && dimensionOf(story) === '2d' ? [...group, views[story.view]] : group
}

/** The faction of each army a uniform names, which the catalogue groups soldiers by. */
const factions = { Partizani: 'Partizani', Četnici: 'Četnici', 'Italijanska vojska': 'Italijani', 'Nemačka kopnena vojska': 'Nemci',
  'Nemačka vojska': 'Nemci', SS: 'Nemci', 'Waffen-SS': 'Nemci', Luftwaffe: 'Nemci' }

/** A soldier sits in the faction of the army his uniform names; one with no such uniform says his own `catalogGroup`. */
export function armyGroupOf(kind, story) {
  if (story.catalogGroup) return story.catalogGroup
  if (kind.id === 'drugi-svetski-rat-3d' || kind.id === 'vojnici') {
    const army = factions[selectedUniform(story, story.looks?.[0])?.army]
    // every soldier belongs to a known army (owner, 2026-11-29)
    if (!army) throw new Error(`The soldier ${story.id} has no army: give it a uniform of one or a catalogGroup`)
    return ['Vojnici', army]
  }
  return [{ 'letelice-3d': 'Avioni', 'artiljerija-3d': 'Artiljerija' }[kind.id] ?? kind.title]
}

/**
 * The sections of the catalogue, the same in 2D and 3D, in the order they show, soldiers first and of them the
 * partisans and the Germans (owner, 2026-11-30); each level of the tree follows it, and a name it lacks comes after.
 */
const sectionOrder = ['Vojnici', 'Partizani', 'Nemci', 'Četnici', 'Italijani', 'Bočno', 'Spreda', 'Odozgo',
  ...vehicleGroups, 'Vozila', 'Vozovi', 'Oklopni vozovi', 'Lokomotive', 'Vagoni', 'Avioni', 'Brodovi', 'Artiljerija', 'Oružje', 'Scenografija', 'Građevine', 'Kuće', 'Ruine', 'Spomenici', 'Selo',
  'Ograde i kapije', 'Zakloni', 'Tragovi rata', 'Olupine', 'Pali borci', 'Krv', 'Predmeti', 'Drveće', 'Teren', 'Efekti']
const rank = title => (index => index < 0 ? sectionOrder.length : index)(sectionOrder.indexOf(title))

/**
 * The stories of the `kinds` with their place in the tree, the dimension first, 3D before 2D (owner, 2026-12-11),
 * sorted by `sectionOrder`; in a group those of its `secondBand` stand after the rest, as the women after the men
 * (owner, 2026-12-03) and the wagons after the locomotives (owner, 2026-12-05), and each band by name in the alphabet
 * (owner, 2026-12-04).
 */
function placed(kinds) {
  const rows = kinds.flatMap(kind => kind.stories.map(story =>
    ({ kind, story, path: [dimensionOf(story).toUpperCase(), ...groupOf(kind, story)] })))
  const order = (a, b) => {
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      if (a[i] === b[i]) continue
      // a story stands in its group before the groups under it
      if (a[i] === undefined || b[i] === undefined) return a[i] === undefined ? -1 : 1
      return i === 0 ? b[i].localeCompare(a[i]) : rank(a[i]) - rank(b[i])
    }
    return 0
  }
  return rows.sort((a, b) => order(a.path, b.path) || Boolean(a.story.secondBand) - Boolean(b.story.secondBand)
    || a.story.name.localeCompare(b.story.name, 'sr'))
}

/**
 * The measured files of a story at `address`: a vehicle's each, with whether an enemy can use it, from
 * `npm run models`, else the fewest triangles the catalogue shows of it in any look, from `npm run catalog-triangles`;
 * none for 2D art.
 */
const measuredFiles = (story, address) => (story.id.endsWith('-3d') && readiness.models[story.id.slice(0, -3)])
  || (address in catalogTriangles ? [{ triangles: catalogTriangles[address] }] : [])

/** An inclusive range, initially unrestricted, with draggable ends and precise numeric entry. */
function triangleRange(maximum) {
  let low = 0, high = maximum
  const field = document.createElement('fieldset')
  field.className = 'catalog-filter catalog-triangle-range'
  const legend = document.createElement('legend')
  legend.textContent = 'Poligoni (trouglovi)'
  const track = document.createElement('div')
  track.className = 'catalog-range-track'
  const values = document.createElement('div')
  values.className = 'catalog-range-values'
  const control = (type, name) => {
    const input = document.createElement('input')
    input.type = type
    input.min = '0'
    input.max = String(maximum)
    input.step = '1'
    input.disabled = maximum === 0
    input.setAttribute('aria-label', name)
    return input
  }
  const from = control('range', 'Donja granica broja trouglova')
  const to = control('range', 'Gornja granica broja trouglova')
  const minimum = control('number', 'Najmanje trouglova')
  const limit = control('number', 'Najviše trouglova')
  for (const [text, input] of [['Od', minimum], ['Do', limit]]) {
    const label = document.createElement('label')
    label.append(text, input)
    values.append(label)
  }
  track.append(from, to)
  field.append(legend, track, values)
  const sync = () => {
    from.value = minimum.value = String(low)
    to.value = limit.value = String(high)
    track.style.setProperty('--range-low', `${maximum ? low / maximum * 100 : 0}%`)
    track.style.setProperty('--range-high', `${maximum ? high / maximum * 100 : 100}%`)
    from.style.zIndex = low === maximum ? '3' : '1'
    from.setAttribute('aria-valuemax', String(high))
    to.setAttribute('aria-valuemin', String(low))
  }
  const inputs = [from, to, minimum, limit]
  for (const input of inputs) {
    const lower = input === from || input === minimum
    const update = commit => {
      const entered = input.valueAsNumber
      // A temporarily empty or incomplete numeric entry keeps the last valid range until committed.
      if (!commit && (!Number.isFinite(entered) || input.type === 'number' &&
        (entered < 0 || entered > maximum || (lower ? entered > high : entered < low)))) return
      const value = Math.max(0, Math.min(maximum, Math.round(Number.isFinite(entered) ? entered : lower ? 0 : maximum)))
      if (lower) {
        low = input.type === 'range' ? Math.min(value, high) : value
        high = Math.max(high, low)
      } else {
        high = input.type === 'range' ? Math.max(value, low) : value
        low = Math.min(low, high)
      }
      sync()
    }
    input.addEventListener('input', () => update(false))
    input.addEventListener('change', () => update(true))
  }
  sync()
  return { field, inputs, get low() {
    return low
  }, get high() {
    return high
  },
  get active() {
    return low > 0 || high < maximum
  } }
}

/** A choice of whether a model is game-ready, all of them last and checked, as radio buttons; `value` is the checked one's. */
function readinessChoice() {
  const label = document.createElement('div')
  label.className = 'catalog-filter'
  label.setAttribute('role', 'radiogroup')
  label.setAttribute('aria-label', 'Game-ready')
  label.append('Game-ready:')
  const radios = [['ready', 'da'], ['unready', 'ne'], ['', 'svi']].map(([value, text]) => {
    const option = document.createElement('label')
    const radio = document.createElement('input')
    radio.type = 'radio'
    radio.name = 'catalog-game-ready'
    radio.value = value
    radio.checked = !value
    option.append(radio, text)
    label.append(option)
    return radio
  })
  return { label, radios, get value() {
    return radios.find(radio => radio.checked).value
  } }
}

/**
 * Navigation owns its disclosure state; stage resets never rebuild this tree. Every group starts closed and nothing of
 * it is remembered past the page (owner, 2026-12-01); a search opens what matches and, cleared, leaves the groups as
 * they were opened by hand.
 */
export function createCatalog(root, kinds) {
  const rows = placed(kinds).map(row => ({ ...row, files: measuredFiles(row.story, addressOf(row.kind, row.story)) }))
  const maximum = rows.flatMap(({ files }) => files).reduce((limit, { triangles }) =>
    Number.isFinite(triangles) ? Math.max(limit, triangles) : limit, 0)
  const range = triangleRange(maximum)
  const opened = new Set()
  const search = document.createElement('input')
  search.type = 'search'
  search.placeholder = 'Pretraži aktere'
  search.setAttribute('aria-label', 'Pretraži aktere')
  const empty = document.createElement('p')
  empty.textContent = 'Nema pronađenih aktera.'
  empty.hidden = true
  const enemyReady = readinessChoice()
  const tree = document.createElement('div')
  const filters = document.createElement('div')
  filters.className = 'catalog-filters'
  filters.id = 'catalog-filters'
  filters.hidden = true
  filters.append(range.field, enemyReady.label)
  const toggle = document.createElement('button')
  toggle.type = 'button'
  toggle.className = 'catalog-filters-toggle'
  toggle.title = 'Filteri'
  toggle.setAttribute('aria-label', 'Filteri')
  toggle.setAttribute('aria-controls', filters.id)
  toggle.setAttribute('aria-expanded', 'false')
  toggle.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 2h14l-5.5 6.5V14l-3-1.5V8.5z"/></svg>'
  toggle.addEventListener('click', () => {
    filters.hidden = !filters.hidden
    toggle.setAttribute('aria-expanded', String(!filters.hidden))
  })
  const field = document.createElement('div')
  field.className = 'catalog-search'
  field.append(search, toggle)
  root.append(field, filters, tree, empty)
  const words = () => normalize(search.value.trim()).split(/\s+/).filter(Boolean)
  const filtersOn = () => range.active || enemyReady.value !== ''
  const filtering = () => words().length > 0 || filtersOn()
  const groups = new Map(), entries = []
  for (const { kind, story, path, files } of rows) {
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
        group.addEventListener('toggle', () => {
          if (filtering()) return
          if (group.open) opened.add(key)
          else opened.delete(key)
          // a dimension opened by hand shows its first story, as the page opens on the first of 2D (owner, 2026-12-02)
          if (group.open && !index && !group.querySelector('a[aria-current="true"]')) group.querySelector('a')?.click()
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
    if (story.secondBand) link.classList.add('catalog-second-band')
    if (story.artViews) parent.insertBefore(link, parent.querySelector(':scope > details'))
    else parent.append(link)
    entries.push({ link, ancestors, files,
      text: normalize([...path, story.name, ...(story.looks ?? []).map(look => look.name)].join(' ')) })
  }
  // the dimension, its sections and their groups fold, as soldiers' armies; a deeper group, as a view, is a heading
  for (const [key, group] of groups) {
    if (key.split('/').length <= 3) continue
    const section = document.createElement('section')
    const heading = document.createElement('h3')
    heading.textContent = group.firstElementChild.textContent
    section.append(heading, ...[...group.children].slice(1))
    group.replaceWith(section)
    groups.set(key, section)
    for (const entry of entries) entry.ancestors = entry.ancestors.filter(ancestor => ancestor !== group)
  }
  // One file must pass every active filter, including both ends of the triangle range.
  const fits = ({ triangles, enemyReady: ready }) => (!range.active || Number.isFinite(triangles) && triangles >= range.low && triangles <= range.high)
    && (!enemyReady.value || ready === (enemyReady.value === 'ready'))
  const passes = files => !filtersOn() || files.some(fits)
  const filter = () => {
    const query = words()
    for (const { link, text, files } of entries) link.hidden = !query.every(word => text.includes(word)) || !passes(files)
    for (const [key, group] of [...groups].reverse()) {
      group.hidden = ![...group.querySelectorAll('a')].some(link => !link.hidden)
      if (group.tagName === 'DETAILS') group.open = filtering() ? !group.hidden : opened.has(key)
    }
    empty.hidden = entries.some(({ link }) => !link.hidden)
    // closed filters still narrow the list: the icon says so
    toggle.classList.toggle('catalog-filters-on', filtersOn())
  }
  search.addEventListener('input', filter)
  for (const control of enemyReady.radios) control.addEventListener('change', filter)
  for (const control of range.inputs) {
    control.addEventListener('input', filter)
    control.addEventListener('change', filter)
  }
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
