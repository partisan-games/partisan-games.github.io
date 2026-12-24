import modelStatistics from '/data/modelStatistics.json' with { type: 'json' }
import { modelPerformance } from '/core/gameplay/modelPerformance.js'

// the model has its nose along +z; turned, it faces ahead, as the game flies it; its height makes its wingspan 0.585 of
// the real one, as Liberator.js's
const body = { file: 'aircraft/boeing-b-17-flying-fortress/model.glb', size: 4.35, angle: Math.PI }

/**
 * Its propellers: the model has only their hubs, which stay; the three blades of the B-24, the same Hamilton Standard
 * propeller, turn on them, 3.53 m across as on the real one, at the scale of the plane.
 */
const blades = { file: 'aircraft/consolidated-b-24-liberator/propeller.glb', scale: 1 }
const discPropellers = { model: blades, engines: [1, 2, 3, 4].map(engine => [`Spinner_${engine}`]), across: 3.53 * .585,
  hubs: true }

/** What to load; the game awaits requestModels(models) before it creates the plane. */
export const models = [body, blades]

/**
 * Where its guns are, as shares of its length and height from its place, the middle of its model, as the model has
 * them: the nose, the top turret behind the cockpit and the tail.
 */
const turrets = [{ ahead: .49, above: -.23 }, { ahead: .27, above: .01 }, { ahead: -.48, above: -.19 }]

/** How it looks, for a warplane made of a body and its model, and what it really was: a Boeing B-17 Flying Fortress. */
export const description = { model: body, discPropellers, physical: modelStatistics['b-17'], performance: modelPerformance['b-17'], turrets }
