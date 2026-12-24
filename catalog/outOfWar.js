import tanks from '/data/theatre/tanks.json' with { type: 'json' }
import armoredVehicles from '/data/theatre/armoredVehicles.json' with { type: 'json' }
import aircraft from '/data/theatre/aircraft.json' with { type: 'json' }
import { slug } from './catalog.js'

const hidden = [...tanks.records, ...armoredVehicles.records, ...aircraft.records].filter(record => record.outOfWar)

// An explicit model link takes precedence over statistics that several variants can share.
const hiddenModels = new Set(hidden.flatMap(({ models, statistics = [] }) =>
  models?.length ? models.map(address => address.split('/').at(-1)) : statistics))

export const outOfWar = (id, name) => hiddenModels.has(id) || hiddenModels.has(slug(name))
