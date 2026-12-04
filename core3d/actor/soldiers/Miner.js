import FrontSoldier, { frontSoldier } from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import { loadedModel } from '/core3d/assets/models.js'
import { warDebris } from '/core3d/actor/buildings/WarDebris.js'
import CoverSoldierModel, { coverSoldiers, modelsOf as soldierModels } from './CoverSoldierModel.js'

/** His charge, a box of the war's debris, laid `ahead` of him, between him and the line, in metres. */
const charge = { model: warDebris['ammunition-box'].model, ahead: .6 }

/** What to load for a miner who is a soldier of `coverSoldiers`. */
export const modelsOf = soldier => [...soldierModels(soldier), charge.model]

/**
 * A miner by the line, a soldier of `coverSoldiers`, the German unless told otherwise, who kneels at `x`, `z` on
 * `groundAt` by the rail, facing the line at `front`, laying his charge beside him, and falls where a round fells
 * him: his body, as tall as he kneels, so a round over his head misses him, and his view, his charge with him.
 * `options` are his view's.
 */
export default function makeMiner({ x, z, groundAt, front, soldier = coverSoldiers.german, ...options }) {
  const body = new FrontSoldier({ x, z, groundAt, size: { ...frontSoldier.size, height: frontSoldier.crouch } })
  body.goal = { x, z, cover: 0 }
  body.inCover = true
  const view = new CoverSoldierModel(body, { front, soldier, ...options })
  const box = loadedModel(charge.model).clone(true)
  // in his group, which turns as he faces, his model looking along -z
  box.position.set(0, 0, -charge.ahead)
  view.mesh.add(box)
  return { body, view }
}
