import { mg42 } from '/core3d/actor/weaponModels.js'
import { waffenSSField } from '/core/actor/soldiers/uniforms.js'
import armedWith from '/core3d/actor/characters/armedWith.js'
import { modelsOf } from '/core3d/actor/characters/withClips.js'
import { falls } from '/core3d/actor/characters/falls.js'

const animDict = { hit: 'Hit Reaction', dead: falls.crouched }

/**
 * The SS gunner as a body, carrying and firing as whatever he holds; his legs are longer than those of the figure the
 * shared bare hand clips were made on, so in them he sinks `bareHandsRaise` metres into the ground.
 */
export const gunner = { uniform: waffenSSField, animDict, body: { speed: 1.8 },
  // his own face and eyes, which every look covers, are not loaded: what the catalogue shows not, no game has (owner)
  model: { file: 'german-machine-gunner/model.fbx', animDict, prefix: 'character/soldier/', angle: Math.PI,
    bareHandsRaise: .08, missingPictures: ['3359EFA0.webp', '278A34A0.webp'] } }

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = armedWith(gunner, mg42)

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = modelsOf([description])
