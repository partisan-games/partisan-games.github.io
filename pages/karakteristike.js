import weaponStatistics from '/data/weaponStatistics.json' with { type: 'json' }
import modelStatistics from '/data/modelStatistics.json' with { type: 'json' }
import thumbnails from '/assets/images/thumbnails/thumbnails.json' with { type: 'json' }
import vehicleCategories from '/data/vehicleCategories.json' with { type: 'json' }

export const escape = value => String(value).replace(/[&<>"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char])

/** A note's text without links: its Markdown links as their text, and the sources it cites, links alone in parentheses, left out. */
export const withoutLinks = text => escape(text).replace(/\s*\(\[[^\]]+\]\([^)]+\)\)/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')

const span = ([low, high]) => low === high ? String(low) : `${low}–${high}`

const number = value => value.toLocaleString('sr-Latn', { maximumFractionDigits: 1 })

/** A value from Wikipedia, and War Thunder's after a slash where it differs; a dash where neither has one. */
const both = (record, read) => {
  const own = read(record), theirs = record.warThunder && read(record.warThunder)
  const shown = [own, theirs].map(value => value === undefined ? '—' : value)
  return escape(theirs === undefined ? shown[0] : shown.join(' / '))
}

const catalogAddress = address => `/pages/katalog.html#${escape(address)}`
const modelLink = (address, label = address.split('/').at(-1)) => `<a class="model" href="${catalogAddress(address)}">${escape(label)}</a>`
const lowpoly = address => /-lowpoly(-\d+)?$/.test(address)

/** A record's own models, without its variants', and the one its name links: the default, or the only one. */
const modelsOf = ({ models = [], variantModels = [], defaultModel }) => {
  const own = models.filter(address => !variantModels.includes(address))
  return { own, primary: own.includes(defaultModel) ? defaultModel : own.length === 1 ? own[0] : undefined }
}

/** The model a record's small picture shows: the one its name links, else its first own. */
export const picturedModel = record => {
  const { own, primary } = modelsOf(record)
  return primary ?? own[0]
}

/** Where the small picture of the catalogue model at `address` lies, as `scripts/thumbnails.mjs` saves it. */
export const thumbnailOf = address => `/assets/images/thumbnails/${address}.webp`

/**
 * A name linked to its model, under its small picture where one is saved, with separate links for additional models and conversions; the one lowpoly model among
 * them is called just "lowpoly" (owner).
 */
export const modelName = record => {
  const { name, modelLabels = {}, variantModels = [] } = record
  const { own, primary } = modelsOf(record)
  const others = own.filter(address => address !== primary)
  const onlyLowpoly = others.filter(lowpoly).length === 1
  const pictured = picturedModel(record)
  const picture = thumbnails.includes(pictured)
    ? `<img class="thumbnail" src="${thumbnailOf(pictured)}" alt="" width="80" height="60" loading="lazy">` : ''
  const labelFor = address => modelLabels[address.split('/').at(-1)]
  const label = escape(name)
  return picture + [`<span class="model-name" title="${label}">${primary ? `<a href="${catalogAddress(primary)}">${label}</a>` : label}</span>`,
    ...others.map(address => modelLink(address, labelFor(address) ?? (onlyLowpoly && lowpoly(address) ? 'lowpoly' : undefined)))]
    .concat(variantModels.map(address => modelLink(address, labelFor(address)))).join(' ')
}
const tons = kg => kg && number(kg / 1000)
const speed = ({ speedKmh, terrainSpeedKmh }) => speedKmh && (terrainSpeedKmh ? `${number(speedKmh)} put, ${number(terrainSpeedKmh)} teren` : number(speedKmh))
const power = ({ powerHp, engines }) => powerHp && (engines ? `${engines} × ${powerHp}` : String(powerHp))
const plain = key => record => escape(record[key] ?? '—')

const whereWhen = ({ whereWhen }) => whereWhen ? `<span class="clip">${withoutLinks(whereWhen)}</span>` : '—'

export const standardColumns = (extra, { showWartimeContext = true } = {}) => {
  const columns = [['Model', modelName], ['Zemlja', plain('country')], ...extra]
  if (showWartimeContext) columns.push(['Na ratištu', whereWhen])
  return columns
}

const speedColumn = ['Brzina km/h', record => both(record, speed)]
const tonsColumn = ['Masa t', record => both(record, ({ massKg }) => tons(massKg))]
const powerColumn = ['Snaga KS', record => both(record, power)]
const armamentColumn = ['Naoružanje', plain('armament')]
const crewColumn = ['Posada', plain('crew')]

/** The columns of a tank or armoured vehicle the vehicles page shows: a heading and how a record shows in it. */
export const tankFrontColumns = [speedColumn, tonsColumn, powerColumn, armamentColumn, crewColumn]

/** An aircraft's `armament` split into its guns and, after the last semicolon, the bombs it names, if any. */
export const gunsAndBombs = ({ armament = '' }) => {
  const cut = armament.lastIndexOf(';'), tail = armament.slice(cut + 1).trim()
  return cut >= 0 && /bomb/i.test(tail) ? [armament.slice(0, cut).trim(), tail] : [armament, undefined]
}

/**
 * The columns of an aircraft the vehicles page shows, its mass empty where it is known: a heading and how a record shows
 * in it. Bombs show only under Bombe: the load the game carries, else those its armament names.
 */
export const aircraftFrontColumns = [speedColumn,
  ['Masa t', record => both(record, ({ massKg, unladenMassKg }) => tons(unladenMassKg ?? massKg))],
  powerColumn, ['Naoružanje', record => escape(gunsAndBombs(record)[0] || '—')],
  ['Bombe', record => escape(record.bombLoad ?? gunsAndBombs(record)[1] ?? '—')], crewColumn]

/** The columns of a car or motorcycle, light enough to weigh in kilograms: a heading and how a record shows in it. */
const lightVehicleColumns = [speedColumn, ['Masa kg', record => both(record, ({ massKg }) => massKg && number(massKg))],
  powerColumn]

/** The columns of each group of machines: a heading and how a record shows in it. */
const machineColumns = {
  truck: [speedColumn, tonsColumn, powerColumn], car: lightVehicleColumns, motorcycle: lightVehicleColumns,
  gun: [['Kalibar', ({ caliberMm }) => escape(caliberMm ? `${number(caliberMm)} mm` : '—')],
    ['Masa t', ({ massKg }) => escape(tons(massKg) || '—')],
    ['Paljba /min', record => escape(record.rate ?? (rateOf(firingOf(record)) || '—'))],
    ['Brzina zrna m/s', record => escape(record.velocity ? span(record.velocity) : firingOf(record).velocity ?? '—')],
    ['Domet m', record => escape(firingOf(record).range ? span(firingOf(record).range) : '—')], crewColumn],
}

/** How the weapon a gun fires by, its `firearm`, fires; nothing when it has none. */
function firingOf({ firearm }) {
  return firearm ? weaponStatistics[firearm] : {}
}

function rateOf({ rate: cyclic, practicalRate }) {
  return [cyclic && span(cyclic), practicalRate && `praktična ${practicalRate}`].filter(Boolean).join(', ')
}

/** The columns of how a weapon fires, from its infobox: a heading and how a record shows in it. */
export const weaponPerformanceColumns = [
  ['Paljba /min', record => escape(rateOf(record) || '—')],
  ['Brzina zrna m/s', ({ velocity }) => escape(velocity ?? '—')],
  ['Domet m', ({ range }) => escape(range ? span(range) : '—')],
]

/** The id and title of the section of vehicle category `id`, its title in the address as the catalogue writes it. */
export const categorySection = id => {
  const { title } = vehicleCategories[id]
  return [title.toLocaleLowerCase('sr-Latn').normalize('NFD').replace(/\p{Diacritic}/gu, '').replaceAll('đ', 'dj')
    .replace(/[^a-z0-9]+/g, '-'), title]
}

/** The id and title of the section of each group of machines: a vehicle's that of its category. */
const machineSections = { ...Object.fromEntries(Object.keys(vehicleCategories).map(id => [id, categorySection(id)])),
  gun: ['topovi', 'Topovi'] }

const collator = new Intl.Collator('sr-Latn', { numeric: true })
const countryOf = ({ country, sortCountry = country }) => sortCountry?.split(',')[0] ?? ''

/** Order by country (or the model family's country when specified), then by name, with unspecified countries last. */
export const ordered = records => records.toSorted((a, b) => (!countryOf(a) - !countryOf(b))
  || collator.compare(countryOf(a), countryOf(b)) || collator.compare(a.name, b.name))

/** A machine shows when it has at least one technical characteristic. */
const filled = (columns, record) => columns.some(([, cell]) => !['', '—'].includes(cell(record) || ''))

export const renderTable = (columns, records) => `<table>
  <thead><tr>${columns.map(([heading]) => `<th>${heading}</th>`).join('')}</tr></thead>
  <tbody>${records.map(record => `<tr>${columns.map(([, cell]) => `<td>${cell(record)}</td>`).join('')}</tr>`).join('')}</tbody>
</table>`

/**
 * The characteristics of the machines of `group`: truck, car, motorcycle or gun; with them the vehicles of the front of
 * that category, `front`, each told on the row of its statistics or, without them, on its own.
 */
export const machineSection = (group, front = []) => {
  const columns = machineColumns[group]
  const told = front.filter(({ category, outOfWar }) => category === group && !outOfWar)
  const story = new Map(told.flatMap(record => [record.statistics ?? []].flat().map(id => [id, record])))
  const records = Object.entries(modelStatistics)
    .filter(([, record]) => record.group === group && filled(columns, record))
    .map(([id, record]) => ({ ...record, whereWhen: story.get(id)?.whereWhen ?? record.whereWhen ?? record.description }))
  const tabled = new Set(records.map(({ name }) => name))
  const alone = told.filter(record => ![record.statistics ?? []].flat().some(id => tabled.has(modelStatistics[id]?.name)))
  return [...machineSections[group], renderTable(standardColumns(columns), ordered([...records, ...alone]))]
}
