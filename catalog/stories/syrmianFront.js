import { separateModels } from './catalogEntries.js'
import Tank, * as tankModule from '/core/gameplay/bodies/vehicles/Tank.js'
import TankSprite from '/core/actor/vehicles/TankSprite.js'
import { partisanTank, germanTank, m15, stug, hotchkiss, t34Brigade, panzerIV } from '/core/actor/tankLooks.js'
import { modelPerformance } from '/core/gameplay/modelPerformance.js'
import modelStatistics from '/data/modelStatistics.json' with { type: 'json' }
import { yawOf } from './helpers.js'
import scales from '../scales.js'
import { playerControls } from '../playerControls.js'
import TankKeys from '/core/gameplay/controllers/TankKeys.js'
import { leftPlayerKeys } from '/core/io/keys.js'

const catalogStatistics = { hotchkiss: 'hotchkiss-h35', 't34-85-brigade': 't-34-85', 'panzer-iv': 'panzer-iv' }

/**
 * A tank alone in the middle of the stage, facing `way`, its shells hitting the stand-in; `facing` is the way its art
 * points; it moves and fights as its model `id` does in the game, driven on the left player's keys.
 */
const tank = (stage, way, { id, kind, art, barrel, facing = 1, rearAim = true }) => {
  const block = new Tank({ kind, rearAim, performance: modelPerformance[id], yaw: yawOf(way), x: stage.width / 2 / stage.projection.pxPerMeter, clock: stage.session.clock,
    targets: [stage.dummy], wreckState: true })
  // Profiles without game performance data still show their historical statistics.
  block.physical ??= modelStatistics[catalogStatistics[id]]
  playerControls(stage, () => new TankKeys(block, { keyboard: stage.keyboard, keys: leftPlayerKeys }))
  stage.add(block, new TankSprite(block, { art, facing, barrel, projection: stage.projection, camera: stage }))
  return block
}

/** The tanks as large as Za Trst's earlier pixel tank, at 25 px a metre. */
const pxPerMeter = scales.side

export const vehicles = [
  { id: t34Brigade.id, name: t34Brigade.name, pxPerMeter, way: 1, block: tankModule, subgroup: 'Tenkovi',
    create: (stage, way) => tank(stage, way, t34Brigade) },
  { id: panzerIV.id, name: panzerIV.name, pxPerMeter, way: -1, block: tankModule, subgroup: 'Tenkovi',
    create: (stage, way) => tank(stage, way, panzerIV) },
  { id: 'partizanski-tenk', name: 'Partizanski tenk', pxPerMeter, way: 1, block: tankModule, subgroup: 'Tenkovi',
    create: (stage, way) => tank(stage, way, partisanTank) },
  { id: 'nemacki-tenk', name: 'Nemački tenk', pxPerMeter, way: -1, block: tankModule, subgroup: 'Tenkovi',
    modelIds: { 'tiger-i': 'nemacki-tenk', 'm15-42': 'm15-42', 'stug-iii': 'stug-iii', hotchkiss: 'hotchkiss' },
    looks: [germanTank, m15, stug, hotchkiss].map(value => ({ id: value.id, name: value.name, value })),
    create: (stage, way, look = germanTank) => tank(stage, way, look) },
].flatMap(story => story.looks ? separateModels(story) : [story])
