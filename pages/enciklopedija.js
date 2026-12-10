import tanks from '/data/theatre/tanks.json' with { type: 'json' }
import armoredVehicles from '/data/theatre/armoredVehicles.json' with { type: 'json' }
import aircraft from '/data/theatre/aircraft.json' with { type: 'json' }
import infantryWeapons from '/data/theatre/infantryWeapons.json' with { type: 'json' }
import uniforms from '/data/theatre/uniforms.json' with { type: 'json' }
import { escape, machineSection, weaponSection, withLinks } from '/pages/karakteristike.js'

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

const table = (columns, records) => `<table>
  <thead><tr>${columns.map(([heading]) => `<th>${heading}</th>`).join('')}</tr></thead>
  <tbody>${records.map(record => `<tr>${columns.map(([, cell]) => `<td>${cell(record)}</td>`).join('')}</tr>`).join('')}</tbody>
</table>`

const part = (title, sections) => ({ title, sections })

const picture = ({ src, full = src, alt, width, height }, index, all) =>
  `<a href="${escape(full)}">${all.length > 1 ? `<b>${index + 1}.</b>` : ''}<img src="${escape(src)}" alt="${escape(alt)}" width="${width}" height="${height}" loading="lazy"></a>`

/** A uniform table: its name, description, project folders when a record has them, and thumbnails that open the original. */
const uniformTable = records => {
  const withFolders = records.some(record => record.folders)
  const cells = record => [escape(record.name), withLinks(record.description), ...withFolders ? [withLinks(record.folders ?? '')] : [],
    `<span class="images">${record.images.map(picture).join('')}</span>`]
  const headings = ['Naziv', 'Opis', ...withFolders ? ['Folder'] : [], 'Slike']
  return `<table>
  <thead><tr>${headings.map(heading => `<th>${heading}</th>`).join('')}</tr></thead>
  <tbody>${records.map(record => `<tr>${cells(record).map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
</table>`
}

const paragraph = text => text ? `<p>${withLinks(text)}</p>` : ''

const armies = [['uniforme-nemci', 'Nemci'], ['uniforme-partizani', 'Partizani']]

/** A section per army, each with a subsection per uniform group. */
const uniformSections = () => armies.map(([id, army]) => [id, army, '', uniforms.filter(section => section.army === army)
  .map(({ id, title, intro, records, note }) => [id, title, paragraph(intro) + uniformTable(records) + paragraph(note)])])

const theatreSection = (id, title, records) => [id, title, table(columnsOf(records), records)]

/** Draws the encyclopedia into `root`: the vehicles, arms and uniforms of the Yugoslav front, then the characteristics, each under its contents. */
export default function renderEncyclopedia(root) {
  const parts = [
    part('Vozila', [theatreSection('tenkovi', 'Tenkovi', tanks), theatreSection('oklopna-vozila', 'Oklopna vozila', armoredVehicles),
      theatreSection('avioni', 'Avioni', aircraft), machineSection('vehicle'), machineSection('ship')]),
    part('Naoružanje', [theatreSection('pesadijsko-naoruzanje', 'Pešadijsko naoružanje', infantryWeapons), machineSection('gun')]),
    part('Uniforme', uniformSections()),
    part('Karakteristike', [weaponSection(), machineSection('tank'), machineSection('aircraft')]),
  ]
  const list = sections => `<ul>${sections.map(([id, heading, , subsections]) =>
    `<li><a href="#${id}">${heading}</a>${subsections ? list(subsections) : ''}</li>`).join('')}</ul>`
  const body = (sections, level) => sections.map(([id, heading, html, subsections]) =>
    `<h${level} id="${id}">${heading}</h${level}>${html}${subsections ? body(subsections, level + 1) : ''}`).join('')
  const contents = `<nav><h2>Sadržaj</h2>${parts.map(({ title, sections }) => `<h3>${title}</h3>${list(sections)}`).join('')}</nav>`
  root.innerHTML = contents + parts.map(({ title, sections }) => `<h1>${title}</h1>${body(sections, 2)}`).join('')
}
