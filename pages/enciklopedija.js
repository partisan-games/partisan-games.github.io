import tankData from '/data/theatre/tanks.json' with { type: 'json' }
import armoredData from '/data/theatre/armoredVehicles.json' with { type: 'json' }
import aircraftData from '/data/theatre/aircraft.json' with { type: 'json' }
import shipData from '/data/theatre/ships.json' with { type: 'json' }
import infantryWeapons from '/data/theatre/infantryWeapons.json' with { type: 'json' }
import uniforms from '/data/theatre/uniforms.json' with { type: 'json' }
import insignia from '/data/theatre/insignia.json' with { type: 'json' }
import weaponStatistics from '/data/weaponStatistics.json' with { type: 'json' }
import modelStatistics from '/data/modelStatistics.json' with { type: 'json' }
import { escape, machineSection, modelName as named, ordered, aircraftFrontColumns, tankFrontColumns, weaponPerformanceColumns, withoutLinks } from '/pages/karakteristike.js'

const text = key => record => record[key] ? withoutLinks(record[key]) : ''

/** Where and when shows at most about four lines, 150 characters, which three of four records fit; a longer one opens on a click. */
const longest = 150
const whereWhen = record => {
  const shown = text('whereWhen')(record)
  return shown.length > longest ? `<span class="clip" title="Klik za ceo tekst">${shown}</span>` : shown
}

/** The variants a machine had on the front, then those its models are, where their names do not already say it. */
const variants = record => {
  const modelled = (record.statistics ?? []).map(key => modelStatistics[key])
    .filter(({ name, variant }) => variant && !name.includes(variant)).map(({ variant }) => variant)
  return text('variants')(record) + modelled.map(variant => `<span class="model">model: ${escape(variant)}</span>`).join('')
}

/** Every column of the encyclopedia, in one order for all its tables: the name first, then what a table's records have; sources stay in the data. */
const columns = [['Naziv', named], ['Tip', text('type')], ['Zemlja', text('country')], ['Varijante', variants], ['Kalibar', text('caliber')],
  ['Broj metaka', text('rounds')], ['Gde i kada', whereWhen]]

const keysOf = { Tip: ['type'], Zemlja: ['country'], Varijante: ['variants'], Kalibar: ['caliber'],
  'Broj metaka': ['rounds'], 'Gde i kada': ['whereWhen'] }

/** The columns some record of `records` fills. */
const columnsOf = records => columns.filter(([heading]) => !keysOf[heading] || records.some(record => keysOf[heading].some(key => key in record)))

const table = (columns, records) => `<table>
  <thead><tr>${columns.map(([heading]) => `<th>${heading}</th>`).join('')}</tr></thead>
  <tbody>${ordered(records).map(record => `<tr>${columns.map(([, cell]) => `<td>${cell(record)}</td>`).join('')}</tr>`).join('')}</tbody>
</table>`

const picture = ({ src, alt, width, height }, index, all) =>
  `<span>${all.length > 1 ? `<b>${index + 1}.</b>` : ''}<img src="${escape(src)}" alt="${escape(alt)}" width="${width}" height="${height}" loading="lazy"></span>`

/** A table of pictured records, uniforms or insignia: the name, description, project folders when a record has them, and thumbnails. */
const pictureTable = records => {
  const withFolders = records.some(record => record.folders)
  const cells = record => [escape(record.name), withoutLinks(record.description), ...withFolders ? [withoutLinks(record.folders ?? '')] : [],
    `<span class="images">${record.images.map(picture).join('')}</span>`]
  const headings = ['Naziv', 'Opis', ...withFolders ? ['Folder'] : [], 'Slike']
  return `<table>
  <thead><tr>${headings.map(heading => `<th>${heading}</th>`).join('')}</tr></thead>
  <tbody>${records.map(record => `<tr>${cells(record).map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
</table>`
}

/**
 * A section per army of `groups`, in their order: its table where the army has a single group, else a subsection per
 * group under the id `idOf` gives the army.
 */
const armySections = (groups, idOf) => [...new Set(groups.map(({ army }) => army))].map(army => {
  const own = groups.filter(group => group.army === army)
  const shown = ({ records }) => pictureTable(records)
  return own.length === 1 ? [own[0].id, army, shown(own[0])] : [idOf(army), army, '', own.map(group => [group.id, group.title, shown(group)])]
})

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

/** The `names` without the words they all begin with, so variants of one type read G-6 and E-3; whole names where that leaves one empty. */
export const variantLabels = names => {
  const words = names.map(name => name.split(' '))
  let shared = 0
  while (words.length > 1 && words.every(each => each.length > shared + 1 && each[shared] === words[0][shared])) shared++
  return words.map(each => each.slice(shared).join(' '))
}

/** The `columns` of a vehicle's characteristics, its `statistics`: each known value under its variant where it has several. */
const statisticsColumns = columns => columns.map(([heading, cell]) => [heading, ({ statistics = [] }) => {
  const labels = variantLabels(statistics.map(key => modelStatistics[key].name))
  const values = statistics.map((key, index) => [labels[index], cell(modelStatistics[key])]).filter(([, value]) => value !== '—')
  const same = values.length === statistics.length && values.every(([, value]) => value === values[0][1])
  return same ? values[0]?.[1] ?? '' : values.map(([name, value]) => statistics.length > 1 ? `${escape(name)}: ${value}` : value).join('<br>')
}])

/** What a ship carries, from its record: tonnage, armament and crew. */
const shipColumns = [['Deplasman t', text('tons')], ['Naoružanje', text('armament')], ['Posada', text('crew')]]

/** The columns of `records`, headed by their model instead of their name. */
const modelColumns = records => [['Model', named], ...columnsOf(records).slice(1)]

/** The encyclopedia's parts, a page and a tab each, with the heading of the page: the tanks, armoured and other vehicles, artillery, aircraft, ships, arms, uniforms and insignia of the Yugoslav front. */
const parts = {
  tenkovi: { title: 'Tenkovi', heading: 'Tenkovi u NOB', page: 'enciklopedija.html',
    sections: () => [theatreSection('tenkovi', 'Tenkovi', tankData.records, [...modelColumns(tankData.records), ...statisticsColumns(tankFrontColumns)])] },
  oklopna: { title: 'Oklopna vozila', heading: 'Oklopna vozila u NOB', page: 'oklopna.html',
    sections: () => [theatreSection('oklopna-vozila', 'Oklopna vozila', armoredData.records, [...modelColumns(armoredData.records), ...statisticsColumns(tankFrontColumns)])] },
  vozila: { title: 'Ostala vozila', heading: 'Ostala vozila u NOB', page: 'vozila.html',
    sections: () => [machineSection('truck'), machineSection('car'), machineSection('motorcycle')] },
  artiljerija: { title: 'Artiljerija', heading: 'Artiljerija u NOB', page: 'artiljerija.html', sections: () => [machineSection('gun')] },
  avioni: { title: 'Avioni', heading: 'Avioni u NOB', page: 'avioni.html',
    sections: () => [theatreSection('avioni', 'Avioni', aircraftData.records, [...modelColumns(aircraftData.records), ...statisticsColumns(aircraftFrontColumns)])] },
  brodovi: { title: 'Brodovi', heading: 'Brodovi u NOB', page: 'brodovi.html',
    sections: () => [theatreSection('brodovi', 'Brodovi', shipData.records, [...modelColumns(shipData.records), ...shipColumns])] },
  naoruzanje: { title: 'Naoružanje', page: 'naoruzanje.html',
    sections: () => [theatreSection('pesadijsko-naoruzanje', 'Pešadijsko naoružanje u NOB', infantryRows(),
      [...modelColumns(infantryWeapons), ...performanceColumns])] },
  uniforme: { title: 'Uniforme', heading: 'Uniforme u NOB', page: 'uniforme.html', sections: () => armySections(uniforms, army => `uniforme-${army.toLowerCase()}`) },
  oznake: { title: 'Oznake', heading: 'Oznake u NOB', page: 'oznake.html', sections: () => armySections(insignia, army => army.toLowerCase()) },
}

export const partNames = Object.keys(parts)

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
  root.onclick = ({ target }) => target.closest('.clip')?.classList.toggle('open')
}
