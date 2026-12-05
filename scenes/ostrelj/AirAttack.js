import { aircraft } from '/core3d/aircraft/derived/ww2Aircraft.js'

/**
 * The plane that attacks the train once it has left the water station (owner): a Bf 109 E-3 of the pool, which comes
 * in `ahead` metres down the line, `aside` of it and `height` metres up, and makes pass after pass at the train until
 * it falls or the train reaches the front. Its guns fire at their real rates, every round aimed at the train flying
 * true (`hitShare`), as it is a target 40 m long on the ground, not a bomber in the air; of those that strike it, one in
 * fifty hits a rider on the open platforms (`share`), which keeps the riders falling about one a pass (estimate).
 */
export const airAttack = { plane: aircraft['bf-109-e3'], ahead: 320, aside: -120, height: 70, hitShare: 1, share: .02 }
