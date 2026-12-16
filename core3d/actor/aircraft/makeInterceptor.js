import Interceptor from '/core/gameplay/bodies/aircraft/Interceptor.js'
import { loadedModel } from '/core3d/assets/models.js'
import { modelSize } from '/core3d/actor/characters/CharacterModel.js'
import WarplaneModel from './WarplaneModel.js'
import { restingPose } from './restingPose.js'
import ProjectilesModel from '../ProjectilesModel.js'
import { createPropeller } from '/core3d/geometry/propeller.js'
import { gunSounds } from '/core/actor/gunSounds.js'
import * as partNames from '/core3d/assets/partNames.js'

/**
 * An enemy fighter from a plane module's `description`, once its models are loaded: a body as big as its model, square
 * in plan so a round from any side meets it, the model that shows it and the tracers and rattle of its guns.
 * `options` are the body's, as its target and clock; `impactAt` finds the ground its wreck scorches, as the model
 * takes it. A model whose propeller is grown into it has one drawn on its nose, `drawnPropeller`: its blades, how far
 * across they reach and where its middle is in the model, `at`.
 */
export default function makeInterceptor({ model, propeller, drawnPropeller, noseWheel, guns, bombs, physical }, options = {},
  { impactAt } = {}) {
  const mesh = loadedModel(model)
  const size = modelSize(mesh)
  const span = Math.max(size.length, size.width)
  const body = new Interceptor({ size: { ...size, length: span, width: span }, guns, bombs, ...restingPose(mesh, partNames.propellerNamesOf(mesh), { noseWheel }),
    ...options })
  body.physical = physical
  return {
    body,
    model: new WarplaneModel(body, { mesh, impactAt, ...propellerOf(body, { propeller, drawnPropeller }) }),
    guns: new ProjectilesModel(body, { shotSound: gunSounds.aircraftGun.shot }),
  }
}

/** The propeller a plane's model turns: its own model's, or one drawn where its nose is, if any. */
export function propellerOf(body, { propeller, drawnPropeller }) {
  if (propeller) return { propeller: loadedModel(propeller) }
  if (!drawnPropeller) return {}
  const [x, y, z] = drawnPropeller.at
  return { propeller: createPropeller(drawnPropeller), propellerPlace: [x, y, z / body.size.length] }
}
