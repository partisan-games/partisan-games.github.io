export const model = { catalogId: 'poljski-top-3d', file: 'weapon/cannon/field-gun-75.glb', scale: 1 }

/** What to load; a game awaits requestModels(models) before it creates one. */
export const models = [model]

/** The same assembled gun with permanent impact marks. */
export const hitModel = { file: 'weapon/cannon/field-gun-75-hit.glb', scale: 1 }

/** The same gun destroyed, Codex's wreck of its model, in the same place and facing (owner, 2026-11-28). */
export const wreckModel = { file: 'weapon/cannon/field-gun-75-wreck.glb', scale: 1 }

/** The box a field gun stops shells with, in metres: across, high and along its barrel and trail. */
export const hitBox = { x: 1.6, y: 1.3, z: 4 }

/**
 * The field gun turns in place and starts with the barrel raised toward the terrace; it stays standing when its crew
 * falls. It swings nothing: its shot is its game's.
 */
export const description = {
  model, animDict: {}, deathPose: 'intact',
  body: { speed: .5, walks: false, pitch: .2, pitchRange: { min: .025, max: .6 }, actions: {} },
}

/** How fast the barrel rises and sinks, in radians a second. */
export const aimRate = .3

/** How fast the gun turns on its trail, in radians a second: as it turned when it was walked round at its speed. */
export const traverseRate = Math.PI / 16
