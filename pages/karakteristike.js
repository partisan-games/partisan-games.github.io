import weaponStatistics from '/data/weaponStatistics.json' with { type: 'json' }
import modelStatistics from '/data/modelStatistics.json' with { type: 'json' }

export const escape = value => String(value).replace(/[&<>"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char])

/** A note's text, with its Markdown links as links. */
export const withLinks = text => escape(text).replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')

const span = ([low, high]) => low === high ? String(low) : `${low}–${high}`

const number = value => value.toLocaleString('sr-Latn', { maximumFractionDigits: 1 })

/** A value from Wikipedia, and War Thunder's after a slash where it differs; a dash where neither has one. */
const both = (record, read) => {
  const own = read(record), theirs = record.warThunder && read(record.warThunder)
  const shown = [own, theirs].map(value => value === undefined ? '—' : value)
  return escape(theirs === undefined ? shown[0] : shown.join(' / '))
}

const named = ({ name, source }) => source ? `<a href="${escape(source)}">${escape(name)}</a>` : escape(name)
const noted = ({ note }) => note ? withLinks(note) : ''
const tons = kg => kg && number(kg / 1000)
const speed = ({ speedKmh, terrainSpeedKmh }) => speedKmh && (terrainSpeedKmh ? `${number(speedKmh)} put, ${number(terrainSpeedKmh)} teren` : number(speedKmh))
const power = ({ powerHp, engines }) => powerHp && (engines ? `${engines} × ${powerHp}` : String(powerHp))
const armor = ({ armorMm }) => armorMm && armorMm.map(number).join(' / ')
/** The guns a plane fires ahead: how many, which, where, and the rounds of each, `p` where they are estimated. */
const forwardGuns = ({ forwardGuns, armamentSource }) => {
  if (!forwardGuns) return '—'
  const guns = forwardGuns.length ? forwardGuns.map(({ gun, count, place, rounds, estimated }) =>
    `${count} × ${weaponStatistics[gun].name}${place ? ` ${place}` : ''} (${number(rounds)}${estimated ? ' p' : ''})`).join(', ') : 'nema'
  return armamentSource ? `<a href="${escape(armamentSource)}">${escape(guns)}</a>` : escape(guns)
}
const plain = key => record => escape(record[key] ?? '—')

/** The columns of each group of machines: a heading and how a record shows in it. */
const machineColumns = {
  tank: [['Model', named], ['Brzina km/h', record => both(record, speed)], ['Masa t', record => both(record, ({ massKg }) => tons(massKg))],
    ['Motor KS', record => both(record, power)], ['Oklop napred / bok mm', record => both(record, armor)],
    ['Glavno oružje', plain('armament')], ['Posada', plain('crew')], ['Napomena', noted]],
  vehicle: [['Model', named], ['Brzina km/h', record => both(record, speed)], ['Masa kg', record => both(record, ({ massKg }) => massKg && number(massKg))],
    ['Prazan kg', record => both(record, ({ unladenMassKg }) => unladenMassKg && number(unladenMassKg))],
    ['Motor KS', record => both(record, power)], ['Napomena', noted]],
  aircraft: [['Model', named], ['Najveća brzina km/h', record => both(record, ({ speedKmh }) => speedKmh && number(speedKmh))],
    ['Prazna masa kg', record => both(record, ({ massKg, unladenMassKg }) => (unladenMassKg ?? massKg) && number(unladenMassKg ?? massKg))],
    ['Motor KS', record => both(record, power)], ['Naoružanje', plain('armament')], ['Posada', plain('crew')],
    ['Izdržljivost (War Thunder)', ({ warThunder }) => escape(warThunder?.durability ?? '—')],
    ['Dužina / raspon m', ({ size, sizeSource }) => size ? `<a href="${escape(sizeSource)}">${number(size.length)} / ${number(size.width)}</a>` : '—'],
    ['Varijanta', plain('variant')], ['Napred', forwardGuns], ['Bombe', plain('bombLoad')],
    ['Napomena', noted]],
  ship: [['Model', named], ['Glavno oružje', plain('armament')], ['Napomena', noted]],
  gun: [['Model', named], ['Kalibar mm', plain('caliberMm')], ['Masa kg', ({ massKg }) => escape(massKg ? number(massKg) : '—')],
    ['Brzina zrna m/s', ({ velocity }) => escape(velocity ? span(velocity) : '—')], ['Brzina paljbe u minuti', plain('rate')],
    ['Posada', plain('crew')], ['Napomena', noted]],
}

const rate = ({ rate: cyclic, practicalRate }) => [cyclic && span(cyclic), practicalRate && `praktična ${practicalRate}`]
  .filter(Boolean).join(', ')

/** The columns of the weapon table: a heading and how a record shows in it. */
const weaponColumns = [
  ['Oružje', named],
  ['Tip', ({ type }) => escape(type)],
  ['Kalibar', ({ caliber }) => escape(caliber ?? '—')],
  ['Metaka', ({ rounds }) => escape(rounds ?? '—')],
  ['Brzina paljbe u minuti', record => escape(rate(record) || '—')],
  ['Brzina zrna m/s', ({ velocity }) => escape(velocity ?? '—')],
  ['Efikasan domet m', ({ range }) => escape(range ? span(range) : '—')],
  ['Napomena', noted],
]

const machineTitles = { tank: 'Tenkovi i oklopna vozila', vehicle: 'Kamioni, automobili i motocikli', aircraft: 'Avioni', ship: 'Brodovi',
  gun: 'Topovi' }

/** A record shows only when it has a value beside its name and note. */
const filled = (columns, record) => columns.slice(1).some(([heading, cell]) => heading !== 'Napomena' && !['', '—'].includes(cell(record) || ''))

const table = (columns, records) => `<table>
  <thead><tr>${columns.map(([heading]) => `<th>${heading}</th>`).join('')}</tr></thead>
  <tbody>${records.filter(record => filled(columns, record)).map(record => `<tr>${columns.map(([, cell]) => `<td>${cell(record)}</td>`).join('')}</tr>`).join('')}</tbody>
</table>`

/** The sections of the real reference values the games use, read from their data: an id, a title and a table. */
export const characteristicSections = () => [
  ['karakteristike-oruzja', 'Pešadijsko, protivavionsko i avionsko naoružanje', table(weaponColumns, Object.values(weaponStatistics))],
  ...Object.entries(machineColumns).map(([group, columns]) => [`karakteristike-${group}`, machineTitles[group],
    table(columns, Object.values(modelStatistics).filter(record => record.group === group))]),
]
