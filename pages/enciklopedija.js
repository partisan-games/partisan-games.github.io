import tanks from '/data/theatre/tanks.json' with { type: 'json' }
import armoredVehicles from '/data/theatre/armoredVehicles.json' with { type: 'json' }
import aircraft from '/data/theatre/aircraft.json' with { type: 'json' }
import infantryWeapons from '/data/theatre/infantryWeapons.json' with { type: 'json' }
import { characteristicSections, escape, withLinks } from '/pages/karakteristike.js'

/** A machine's name, followed by a link to each of its models in the catalogue. */
const named = ({ name, models = [] }) => [escape(name), ...models.map(address =>
  `<a class="model" href="/pages/catalog.html#${escape(address)}">${escape(address.split('/').at(-1))}</a>`)].join(' ')

const text = key => record => record[key] ? withLinks(record[key]) : ''

/** Every column of the encyclopedia, in one order for all its tables: the name first, then what a table's records have; sources stay in the data. */
const columns = [['Naziv', named], ['Tip', text('type')], ['Zemlja', text('country')],
  ['Vojske', ({ armies = [] }) => escape(armies.join(', '))], ['Varijante', text('variants')], ['Kalibar', text('caliber')],
  ['Broj metaka', text('rounds')], ['Gde i kada', text('whereWhen')]]

const keysOf = { Tip: ['type'], Zemlja: ['country'], Vojske: ['armies'], Varijante: ['variants'], Kalibar: ['caliber'],
  'Broj metaka': ['rounds'], 'Gde i kada': ['whereWhen'] }

/** The columns some record of `records` fills. */
const columnsOf = records => columns.filter(([heading]) => !keysOf[heading] || records.some(record => keysOf[heading].some(key => key in record)))

const tables = [
  ['tenkovi', 'Tenkovi', tanks],
  ['oklopna-vozila', 'Oklopna vozila', armoredVehicles],
  ['avioni', 'Avioni', aircraft],
  ['pesadijsko-naoruzanje', 'Pešadijsko naoružanje', infantryWeapons],
]

const table = (columns, records) => `<table>
  <thead><tr>${columns.map(([heading]) => `<th>${heading}</th>`).join('')}</tr></thead>
  <tbody>${records.map(record => `<tr>${columns.map(([, cell]) => `<td>${cell(record)}</td>`).join('')}</tr>`).join('')}</tbody>
</table>`

const part = (title, sections) => ({ title, sections })

/** Draws the encyclopedia into `root`: the arms and vehicles of the Yugoslav front, then their characteristics, each under its contents. */
export default function renderEncyclopedia(root) {
  const parts = [part('Naoružanje i vozila', tables.map(([id, title, records]) => [id, title, table(columnsOf(records), records)])),
    part('Karakteristike', characteristicSections())]
  const contents = `<nav><h2>Sadržaj</h2>${parts.map(({ title, sections }) => `<h3>${title}</h3><ul>${
    sections.map(([id, heading]) => `<li><a href="#${id}">${heading}</a></li>`).join('')}</ul>`).join('')}</nav>`
  root.innerHTML = contents + parts.map(({ title, sections }) => `<h1>${title}</h1>${
    sections.map(([id, heading, html]) => `<h2 id="${id}">${heading}</h2>${html}`).join('')}`).join('')
}
