import { aircraft, pair } from '/core3d/aircraft/derived/ww2Aircraft.js'

/**
 * The Bf 109 E-3 of October 1942 in the light model of the pool (owner): its flight and guns, two MG 17 in the cowling
 * where the model's guns are and an MG FF in each wing, placed as on the E-3's own model, relative to the cowling ones.
 */
const light = aircraft['bf-109-lowpoly-2'], e3 = aircraft['bf-109-e3']
const bf109e3 = { ...light, description: { ...light.description, physical: e3.description.physical, bombs: 0, guns: [
  pair('mg17', 1000, { ahead: 2, up: 1, side: .12 }), pair('mgff', 60, { ahead: 1.49, up: .38, side: 2.25 })] } }

/**
 * The plane that attacks the train once it has left the water station (owner): that Bf 109 E-3, which comes
 * in `ahead` metres down the line, `aside` of it and `height` metres up, and makes pass after pass at the train until
 * it falls or the train reaches the front. Its guns fire at their real rates, every round aimed at the train flying
 * true (`hitShare`), as it is a target 40 m long on the ground, not a bomber in the air; of those that strike it, one in
 * fifty hits a rider on the open platforms (`share`), which keeps the riders falling about one a pass (estimate).
 */
export const airAttack = { plane: bf109e3, ahead: 320, aside: -120, height: 70, hitShare: 1, share: .02 }
