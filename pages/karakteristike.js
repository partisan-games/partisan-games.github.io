import weaponStatistics from '/data/weaponStatistics.json' with { type: 'json' }
import modelStatistics from '/data/modelStatistics.json' with { type: 'json' }
import thumbnails from '/assets/images/thumbnails/thumbnails.json' with { type: 'json' }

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

const catalogAddress = address => `/pages/catalog.html#${escape(address)}`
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
  const { name, variantModels = [] } = record
  const { own, primary } = modelsOf(record)
  const others = own.filter(address => address !== primary)
  const onlyLowpoly = others.filter(lowpoly).length === 1
  const pictured = picturedModel(record)
  const picture = thumbnails.includes(pictured)
    ? `<img class="thumbnail" src="${thumbnailOf(pictured)}" alt="" width="80" height="60" loading="lazy">` : ''
  return picture + [primary ? `<a href="${catalogAddress(primary)}">${escape(name)}</a>` : escape(name),
    ...others.map(address => onlyLowpoly && lowpoly(address) ? modelLink(address, 'lowpoly') : modelLink(address))]
    .concat(variantModels.map(address => modelLink(address))).join(' ')
}
const tons = kg => kg && number(kg / 1000)
const speed = ({ speedKmh, terrainSpeedKmh }) => speedKmh && (terrainSpeedKmh ? `${number(speedKmh)} put, ${number(terrainSpeedKmh)} teren` : number(speedKmh))
const power = ({ powerHp, engines }) => powerHp && (engines ? `${engines} × ${powerHp}` : String(powerHp))
const plain = key => record => escape(record[key] ?? '—')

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
const lightVehicleColumns = [['Model', modelName], speedColumn, ['Masa kg', record => both(record, ({ massKg }) => massKg && number(massKg))],
  powerColumn]

/** The columns of each group of machines: a heading and how a record shows in it. */
const machineColumns = {
  truck: [['Model', modelName], speedColumn, tonsColumn, powerColumn], car: lightVehicleColumns, motorcycle: lightVehicleColumns,
  gun: [['Model', modelName], ['Kalibar', ({ caliberMm }) => escape(caliberMm ? `${number(caliberMm)} mm` : '—')],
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

/** The id and title of the section of each group of machines. */
const machineSections = { truck: ['kamioni', 'Kamioni'], car: ['automobili', 'Automobili'], motorcycle: ['motocikli', 'Motocikli'],
  gun: ['topovi', 'Topovi'] }

const collator = new Intl.Collator('sr-Latn', { numeric: true })
const countryOf = ({ country }) => country?.split(',')[0] ?? ''

/** Records in the order of every encyclopedia table: by country of origin, those without one last, then by name, numbers by size. */
export const ordered = records => records.toSorted((a, b) => (!countryOf(a) - !countryOf(b))
  || collator.compare(countryOf(a), countryOf(b)) || collator.compare(a.name, b.name))

/** A record shows only when it has a value beside its name. */
const filled = (columns, record) => columns.slice(1).some(([, cell]) => !['', '—'].includes(cell(record) || ''))

const table = (columns, records) => `<table>
  <thead><tr>${columns.map(([heading]) => `<th>${heading}</th>`).join('')}</tr></thead>
  <tbody>${ordered(records).filter(record => filled(columns, record)).map(record => `<tr>${columns.map(([, cell]) => `<td>${cell(record)}</td>`).join('')}</tr>`).join('')}</tbody>
</table>`

/** The characteristics of the machines of `group`: truck, car, motorcycle or gun. */
export const machineSection = group => [...machineSections[group],
  table(machineColumns[group], Object.values(modelStatistics).filter(record => record.group === group))]
