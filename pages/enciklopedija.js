import tankData from '/data/theatre/tanks.json' with { type: 'json' }
import armoredData from '/data/theatre/armoredVehicles.json' with { type: 'json' }
import aircraftData from '/data/theatre/aircraft.json' with { type: 'json' }
import shipData from '/data/theatre/ships.json' with { type: 'json' }
import infantryWeapons from '/data/theatre/infantryWeapons.json' with { type: 'json' }
import uniforms from '/data/theatre/uniforms.json' with { type: 'json' }
import insignia from '/data/theatre/insignia.json' with { type: 'json' }
import weaponStatistics from '/data/weaponStatistics.json' with { type: 'json' }
import modelStatistics from '/data/modelStatistics.json' with { type: 'json' }
import vehicleCategories from '/data/vehicleCategories.json' with { type: 'json' }
import { categorySection, escape, machineSection, ordered, aircraftFrontColumns, tankFrontColumns, weaponPerformanceColumns, withoutLinks, renderTable, standardColumns } from '/pages/karakteristike.js'

const text = key => record => record[key] ? withoutLinks(record[key]) : ''

/** The variants a machine had on the front, then those its models are, where their names do not already say it. */
const variants = record => {
  const modelled = (record.statistics ?? []).map(key => modelStatistics[key])
    .filter(({ name, variant }) => variant && !name.includes(variant)).map(({ variant }) => variant)
  return text('variants')(record) + modelled.map(variant => `<span class="model">model: ${escape(variant)}</span>`).join('')
}

const optionalColumns = [['type', 'Tip', text('type')], ['variants', 'Varijante', variants],
  ['caliber', 'Kalibar', text('caliber')], ['rounds', 'Broj metaka', text('rounds')]]

const picture = ({ src, alt, width, height }, index, all) =>
  `<span>${all.length > 1 ? `<b>${index + 1}.</b>` : ''}<img src="${escape(src)}" alt="${escape(alt)}" width="${width}" height="${height}" loading="lazy"></span>`

/** A table of pictured records, uniforms or insignia: the name, description, project folders when a record has them, and thumbnails. */
const pictureTable = ({ country, records }) => {
  const columns = [['Opis', text('description')]]
  if (records.some(record => record.folders)) columns.push(['Folder', text('folders')])
  columns.push(['Slike', record => `<span class="images">${record.images.map(picture).join('')}</span>`])
  return renderTable(standardColumns(columns, { showWartimeContext: false }), records.map(record => ({ country, ...record })))
}

/**
 * A section per army of `groups`, in their order: its table where the army has a single group, else a subsection per
 * group under the id `idOf` gives the army.
 */
const armySections = (groups, idOf) => [...new Set(groups.map(({ army }) => army))].map(army => {
  const own = groups.filter(group => group.army === army)
  return own.length === 1 ? [own[0].id, army, pictureTable(own[0])] :
    [idOf(army), army, '', own.map(group => [group.id, group.title, pictureTable(group)])]
})

/** A section of the front's records with any applicable optional columns. */
const theatreSection = (id, title, records, extra) => {
  const shown = records.filter(({ outOfWar }) => !outOfWar)
  const columns = optionalColumns.filter(([key]) => shown.some(record => key in record)).map(([, heading, cell]) => [heading, cell])
  return [id, title, renderTable(standardColumns([...columns, ...extra]), ordered(shown))]
}

/** How a weapon fires, from its characteristics, its `statistics`; empty where it has none. */
const performanceColumns = weaponPerformanceColumns.map(([heading, cell]) =>
  [heading, ({ statistics }) => statistics ? cell(weaponStatistics[statistics]) : ''])

const transcribed = new Set(infantryWeapons.map(({ statistics }) => statistics))
const infantryTypes = new Set(infantryWeapons.map(({ type }) => type))

/** The transcript of Oružje NOB, then the infantry weapons with characteristics that it lacks. */
const infantryRows = () => [...infantryWeapons.map(record => ({
  whereWhen: weaponStatistics[record.statistics]?.whereWhen,
  ...record,
})), ...Object.entries(weaponStatistics)
  .filter(([key, { type }]) => !transcribed.has(key) && infantryTypes.has(type))
  .map(([key, record]) => ({ ...record, statistics: key }))]

/** The weapon categories of the arms page, in its order, each with the types of the table it holds; the rest are Ostalo. */
const weaponCategories = [
  ['puske', 'Puške', ['Puška', 'PAP', 'Jurišna puška']],
  ['pistolji', 'Pištolji', ['Pištolj', 'Signalni Pištolj']],
  ['automati', 'Automati', ['Automat']],
  ['mitraljezi', 'Mitraljezi', ['Puškomitraljez', 'Univerzalni mitraljez', 'Srednji mitraljez', 'Teški mitraljez', 'Mitraljez sa aviona']],
  ['bombe', 'Bombe', ['Ručna granata']],
  ['protivtenkovsko', 'Protivtenkovsko oružje', ['PT puška', 'Ručni bacač']],
]

/** The infantry weapons as a section per category that has any, then Ostalo for types no category names. */
const weaponSections = () => {
  const rows = infantryRows()
  const named = new Set(weaponCategories.flatMap(([, , types]) => types))
  return [...weaponCategories, ['ostalo', 'Ostalo', [...new Set(rows.map(({ type }) => type))].filter(type => !named.has(type))]]
    .map(([id, title, types]) => [id, title, rows.filter(({ type }) => types.includes(type))])
    .filter(([, , records]) => records.length)
    .map(([id, title, records]) => theatreSection(id, title, records, performanceColumns))
}

/** The `names` without the words they all begin with, so variants of one type read G-6 and E-3; whole names where that leaves one empty. */
export const variantLabels = names => {
  const words = names.map(name => name.split(' '))
  let shared = 0
  while (words.length > 1 && words.every(each => each.length > shared + 1 && each[shared] === words[0][shared])) shared++
  return words.map(each => each.slice(shared).join(' '))
}

/** Group Sherman's main guns by variant and print their shared machine guns once. */
const shermanArmament = values => {
  const separator = values[0]?.[1].indexOf(', ') ?? -1
  if (separator === -1) return

  const machineGuns = values[0][1].slice(separator + 2)
  const sharedSuffix = `, ${machineGuns}`
  if (!values.every(([, value]) => value.endsWith(sharedSuffix))) return

  const guns = new Map()
  for (const [name, value] of values) {
    const gun = value.slice(0, -sharedSuffix.length)
    if (!guns.has(gun)) guns.set(gun, [])
    guns.get(gun).push(escape(name))
  }
  const rows = [...guns].map(([gun, names]) => `${names.join(', ')}: ${gun}`)
  return [...rows, `Zajednički mitraljezi: ${machineGuns.replaceAll(', ', ' + ')}`].join('<br>')
}

/** The `columns` of a vehicle's characteristics, its `statistics`: each known value under its variant where it has several. */
const statisticsColumns = columns => columns.map(([heading, cell]) => [heading, ({ statistics = [] }) => {
  const labels = variantLabels(statistics.map(key => modelStatistics[key].name))
  const values = statistics.map((key, index) => [labels[index], cell(modelStatistics[key])]).filter(([, value]) => value !== '—')
  const same = values.length === statistics.length && values.every(([, value]) => value === values[0][1])
  if (same) return values[0]?.[1] ?? ''
  if (statistics.includes('m4-sherman') && heading === 'Naoružanje' && values.length === statistics.length) {
    const grouped = shermanArmament(values)
    if (grouped) return grouped
  }
  return values.map(([label, value]) => statistics.length > 1 ? `${escape(label)}: ${value}` : value).join('<br>')
}])

/** What a ship carries, from its record: tonnage, armament and crew. */
const shipColumns = [['Deplasman t', text('tons')], ['Naoružanje', text('armament')], ['Posada', text('crew')]]

/** The vehicle categories on `page`, as the list places them. */
const categoriesOn = page => Object.keys(vehicleCategories).filter(id => vehicleCategories[id].page === page)

/** The vehicles of the front on `page`, a section per category of it that has any. */
const vehicleRecords = [...tankData.records, ...armoredData.records]
const categorySections = page => categoriesOn(page)
  .map(id => [id, vehicleRecords.filter(({ category }) => category === id)])
  .filter(([, records]) => records.some(({ outOfWar }) => !outOfWar))
  .map(([id, records]) => theatreSection(...categorySection(id), records, statisticsColumns(tankFrontColumns)))

/** The encyclopedia's parts, a page and a tab each, with the heading of the page: the tanks, armoured and other vehicles, artillery, aircraft, ships, arms, uniforms and insignia of the Yugoslav front. */
const parts = {
  tenkovi: { title: 'Tenkovi', heading: 'Tenkovi u NOB', page: 'enciklopedija.html',
    sections: () => categorySections('Tenkovi') },
  oklopna: { title: 'Oklopna vozila', heading: 'Oklopna vozila u NOB', page: 'oklopna.html',
    sections: () => categorySections('Oklopna vozila') },
  vozila: { title: 'Obična vozila', heading: 'Obična vozila u NOB', page: 'vozila.html',
    sections: () => categoriesOn('Obična vozila').map(category => machineSection(category, vehicleRecords)) },
  artiljerija: { title: 'Artiljerija', heading: 'Artiljerija u NOB', page: 'artiljerija.html', sections: () => [machineSection('gun')] },
  avioni: { title: 'Avioni', heading: 'Avioni u NOB', page: 'avioni.html',
    sections: () => [theatreSection('avioni', 'Avioni', aircraftData.records, statisticsColumns(aircraftFrontColumns))] },
  brodovi: { title: 'Brodovi', heading: 'Brodovi u NOB', page: 'brodovi.html',
    sections: () => [theatreSection('brodovi', 'Brodovi', shipData.records, shipColumns)] },
  naoruzanje: { title: 'Naoružanje', heading: 'Pešadijsko naoružanje u NOB', page: 'naoruzanje.html', sections: weaponSections },
  uniforme: { title: 'Uniforme', heading: 'Uniforme u NOB', page: 'uniforme.html', sections: () => armySections(uniforms, army => `uniforme-${army.toLowerCase()}`) },
  oznake: { title: 'Oznake', heading: 'Oznake u NOB', page: 'oznake.html', sections: () => armySections(insignia, army => army.toLowerCase()) },
}

export const partNames = Object.keys(parts)

const canToggleClip = clip => clip.classList.contains('open') || clip.scrollHeight > clip.clientHeight

/**
 * Draws the encyclopedia part `name` into `root`: the tabs to every part's page, then the part's contents, when it has
 * several sections, and its sections.
 */
export default function renderEncyclopedia(root, name) {
  const sections = parts[name].sections()
  const link = ([id, heading]) => `<a href="#${id}">${heading}</a>`
  const list = sections => `<ul>${sections.map(section => `<li>${link(section)}</li>`).join('')}</ul>`
  /** The links to sections, each over the links to its subsections. */
  const titled = sections => sections.map(section => `<p>${link(section)}</p>${section[3] ? list(section[3]) : ''}`).join('')
  const contentsOf = sections => sections.some(([, , , subsections]) => subsections) ? titled(sections) : list(sections)
  const body = (sections, level) => sections.map(([id, heading, html, subsections]) =>
    `<h${level} id="${id}">${heading}</h${level}>${html}${subsections ? body(subsections, level + 1) : ''}`).join('')
  const tabs = `<nav class="tabs" aria-label="Delovi enciklopedije">${Object.entries(parts).map(([key, { title, page }]) =>
    `<a href="/pages/${page}"${key === name ? ' aria-current="page"' : ''}>${title}</a>`).join('')}</nav>`
  const contents = sections.length > 1 ? `<nav class="contents">${contentsOf(sections)}</nav>` : ''
  const { heading } = parts[name]
  // A page without a heading of its own has one section, whose title heads it; a page with one has no second title over a lone section (owner).
  const [[id, , html]] = sections
  const main = !heading ? body(sections, 1) : sections.length === 1 ? `<div id="${id}">${html}</div>` : body(sections, 2)
  root.innerHTML = `${tabs}${heading ? `<h1>${heading}</h1>` : ''}${contents}${main}`
  root.onpointerover = ({ target }) => {
    const clip = target.closest('.clip')
    if (!clip) return
    const canToggle = canToggleClip(clip)
    clip.classList.toggle('expandable', canToggle)
    clip.title = canToggle ? 'Klik za ceo tekst' : ''
  }
  root.onclick = ({ target }) => {
    const clip = target.closest('.clip')
    if (clip && canToggleClip(clip)) clip.classList.toggle('open')
  }
}
