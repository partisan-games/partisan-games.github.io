import modelStatistics from '/data/modelStatistics.json' with { type: 'json' }
import pool from '/data/ww2Aircraft.json' with { type: 'json' }
import { modelPerformance } from '/core/gameplay/modelPerformance.js'

const { file, size, noseDeg, propellerNames } = pool.beaufighter

// its height makes its wingspan 0.585 of the real one, as the Ratweek bombers' (Liberator.js)
const body = { file, size: size * .585, angle: noseDeg * Math.PI / 180 }

/** What to load; the game awaits requestModels(models) before it creates the plane. */
export const models = [body]

/** Where its one gun is, as shares of its length and height from its place: the observer's Vickers K behind the wings. */
const turrets = [{ ahead: -.12, above: .2 }]

/**
 * How it looks, for a warplane made of a body and its model, and what it really was: a Bristol Beaufighter, which the
 * Balkan Air Force flew with rockets against the railways of Yugoslavia in Ratweek.
 */
export const description = { model: body, propellerNames, physical: modelStatistics.beaufighter,
  performance: modelPerformance.beaufighter, turrets }
