import tanks from '/data/theatre/tanks.json' with { type: 'json' }
import armoredVehicles from '/data/theatre/armoredVehicles.json' with { type: 'json' }
import aircraft from '/data/theatre/aircraft.json' with { type: 'json' }
import infantryWeapons from '/data/theatre/infantryWeapons.json' with { type: 'json' }
import uniforms from '/data/theatre/uniforms.json' with { type: 'json' }
import weaponStatistics from '/data/weaponStatistics.json' with { type: 'json' }
import modelStatistics from '/data/modelStatistics.json' with { type: 'json' }
import { aircraftWeaponSection, escape, machineSection, aircraftFrontColumns, tankFrontColumns, weaponPerformanceColumns, withoutLinks } from '/pages/karakteristike.js'

const catalogAddress = address => `/pages/catalog.html#${escape(address)}`

/** A machine's name, a link to its model in the catalogue when it has one, else followed by a link to each of its models. */
const named = ({ name, models = [] }) => models.length === 1 ? `<a href="${catalogAddress(models[0])}">${escape(name)}</a>`
  : [escape(name), ...models.map(address => `<a class="model" href="${catalogAddress(address)}">${escape(address.split('/').at(-1))}</a>`)].join(' ')

const text = key => record => record[key] ? withoutLinks(record[key]) : ''

/** The variants a machine had on the front, then those its models are, where their names do not already say it. */
const variants = record => {
  const modelled = (record.statistics ?? []).map(key => modelStatistics[key])
    .filter(({ name, variant }) => variant && !name.includes(variant)).map(({ variant }) => variant)
  return text('variants')(record) + modelled.map(variant => `<span class="model">model: ${escape(variant)}</span>`).join('')
}

/** Every column of the encyclopedia, in one order for all its tables: the name first, then what a table's records have; sources stay in the data. */
const columns = [['Naziv', named], ['Tip', text('type')], ['Zemlja', text('country')], ['Varijante', variants], ['Kalibar', text('caliber')],
  ['Broj metaka', text('rounds')], ['Gde i kada', text('whereWhen')]]

const keysOf = { Tip: ['type'], Zemlja: ['country'], Varijante: ['variants'], Kalibar: ['caliber'],
  'Broj metaka': ['rounds'], 'Gde i kada': ['whereWhen'] }

/** The columns some record of `records` fills. */
const columnsOf = records => columns.filter(([heading]) => !keysOf[heading] || records.some(record => keysOf[heading].some(key => key in record)))

const table = (columns, records) => `<table>
  <thead><tr>${columns.map(([heading]) => `<th>${heading}</th>`).join('')}</tr></thead>
  <tbody>${records.map(record => `<tr>${columns.map(([, cell]) => `<td>${cell(record)}</td>`).join('')}</tr>`).join('')}</tbody>
</table>`

const picture = ({ src, alt, width, height }, index, all) =>
  `<span>${all.length > 1 ? `<b>${index + 1}.</b>` : ''}<img src="${escape(src)}" alt="${escape(alt)}" width="${width}" height="${height}" loading="lazy"></span>`

/** A uniform table: its name, description, project folders when a record has them, and thumbnails. */
const uniformTable = records => {
  const withFolders = records.some(record => record.folders)
  const cells = record => [escape(record.name), withoutLinks(record.description), ...withFolders ? [withoutLinks(record.folders ?? '')] : [],
    `<span class="images">${record.images.map(picture).join('')}</span>`]
  const headings = ['Naziv', 'Opis', ...withFolders ? ['Folder'] : [], 'Slike']
  return `<table>
  <thead><tr>${headings.map(heading => `<th>${heading}</th>`).join('')}</tr></thead>
  <tbody>${records.map(record => `<tr>${cells(record).map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
</table>`
}

const paragraph = text => text ? `<p>${withoutLinks(text)}</p>` : ''

const armies = [['uniforme-nemci', 'Nemci'], ['uniforme-partizani', 'Partizani']]

/** A section per army, each with a subsection per uniform group. */
const uniformSections = () => armies.map(([id, army]) => [id, army, '', uniforms.filter(section => section.army === army)
  .map(({ id, title, intro, records, note }) => [id, title, paragraph(intro) + uniformTable(records) + paragraph(note)])])

const last = 'Gde i kada'

/** A section of the front's records, but those that were not on it, with the columns `shown` in their order, but where and when always last. */
const theatreSection = (id, title, records, shown = columnsOf(records)) => [id, title,
  table([...shown.filter(([heading]) => heading !== last), ...shown.filter(([heading]) => heading === last)], records.filter(({ outOfWar }) => !outOfWar))]

/** How a weapon fires, from its characteristics, its `statistics`; empty where it has none. */
const performanceColumns = weaponPerformanceColumns.map(([heading, cell]) =>
  [heading, ({ statistics }) => statistics ? cell(weaponStatistics[statistics]) : ''])

const transcribed = new Set(infantryWeapons.map(({ statistics }) => statistics))
const infantryTypes = new Set(infantryWeapons.map(({ type }) => type))

/** The transcript of Oružje NOB, then the infantry weapons with characteristics that it lacks. */
const infantryRows = () => [...infantryWeapons, ...Object.entries(weaponStatistics)
  .filter(([key, { type }]) => !transcribed.has(key) && infantryTypes.has(type))
  .map(([key, { name, type, caliber, rounds }]) => ({ name, type, caliber, rounds, statistics: key }))]

/** The `columns` of a vehicle's characteristics, its `statistics`: each known value under its name where it has several. */
const statisticsColumns = columns => columns.map(([heading, cell]) => [heading, ({ statistics = [] }) => statistics
  .map(key => [modelStatistics[key].name, cell(modelStatistics[key])]).filter(([, value]) => value !== '—')
  .map(([name, value]) => statistics.length > 1 ? `${escape(name)}: ${value}` : value).join('<br>')])

/** The columns of `records`, headed by their model instead of their name. */
const modelColumns = records => [['Model', named], ...columnsOf(records).slice(1)]

/** The encyclopedia's parts, a page and a tab each: the vehicles, aircraft, arms, artillery and uniforms of the Yugoslav front. */
const parts = {
  vozila: { title: 'Vozila', page: 'enciklopedija.html', sections: () => [theatreSection('tenkovi', 'Tenkovi', tanks, [...modelColumns(tanks), ...statisticsColumns(tankFrontColumns)]),
    theatreSection('oklopna-vozila', 'Oklopna vozila', armoredVehicles, [...modelColumns(armoredVehicles), ...statisticsColumns(tankFrontColumns)]),
    machineSection('truck'), machineSection('car'), machineSection('motorcycle')] },
  avioni: { title: 'Avioni', page: 'avioni.html',
    sections: () => [theatreSection('avioni', 'Avioni', aircraft, [...modelColumns(aircraft), ...statisticsColumns(aircraftFrontColumns)]),
      aircraftWeaponSection()] },
  naoruzanje: { title: 'Naoružanje', page: 'naoruzanje.html',
    sections: () => [theatreSection('pesadijsko-naoruzanje', 'Pešadijsko naoružanje u NOB', infantryRows(),
      [...modelColumns(infantryWeapons), ...performanceColumns])] },
  artiljerija: { title: 'Artiljerija', page: 'artiljerija.html', sections: () => [machineSection('gun')] },
  uniforme: { title: 'Uniforme', page: 'uniforme.html', sections: uniformSections },
}

export const partNames = Object.keys(parts)

/**
 * Draws the encyclopedia part `name` into `root`: the tabs to every part's page, then the part's contents, when it has
 * several sections, with the titles of those with subsections over the links to these, and its sections.
 */
export default function renderEncyclopedia(root, name) {
  const sections = parts[name].sections()
  const list = sections => `<ul>${sections.map(([id, heading]) => `<li><a href="#${id}">${heading}</a></li>`).join('')}</ul>`
  const contentsOf = sections => sections.some(([, , , subsections]) => subsections)
    ? sections.map(([, heading, , subsections]) => `<p>${heading}</p>${list(subsections ?? [])}`).join('') : list(sections)
  const body = (sections, level) => sections.map(([id, heading, html, subsections]) =>
    `<h${level} id="${id}">${heading}</h${level}>${html}${subsections ? body(subsections, level + 1) : ''}`).join('')
  const tabs = `<nav class="tabs" aria-label="Delovi enciklopedije">${Object.entries(parts).map(([key, { title, page }]) =>
    `<a href="/pages/${page}"${key === name ? ' aria-current="page"' : ''}>${title}</a>`).join('')}</nav>`
  const contents = sections.length > 1 ? `<nav class="contents">${contentsOf(sections)}</nav>` : ''
  root.innerHTML = tabs + contents + body(sections, 2)
}
