import GrenadeHand, { grenades } from '/core/gameplay/bodies/characters/GrenadeHand.js'
import Grenadier from '/core/gameplay/controllers/Grenadier.js'
import makeCharacter from '/core3d/actor/characters/makeCharacter.js'
import withClips, { modelsOf as figureModels } from '/core3d/actor/characters/withClips.js'
import { withGrenades } from '/core3d/actor/characters/armedWith.js'
import GrenadeInHand from '/core3d/actor/characters/GrenadeInHand.js'
import GrenadeModel, { grenadeModels } from '/core3d/actor/GrenadeModel.js'
import { grenadier as germanGrenadier } from '/core3d/actor/derived/ww2/GermanSoldier.js'
import { description as chetnik } from '/core3d/actor/derived/ww2/Chetnik.js'
import { dressedAs } from '/core3d/actor/looks/lookBook.js'

/** The clips of a bomber: he waits crouched, stands and throws, flinches and falls. */
export const clips = ['idle', 'crouch', 'throw', 'hit', 'dead']

/** The bombers: the German rifleman with his stick grenades, and the Chetnik with spoon grenades. */
export const bombers = {
  german: { description: withClips(dressedAs(germanGrenadier, 'germanRifleman'), clips), grenade: 'stick' },
  chetnik: { description: withClips(withGrenades(chetnik, 'spoon'), clips), grenade: 'spoon' },
}

/** What to load for a bomber of `bombers`. */
export const modelsOf = ({ description, grenade }) => [...figureModels([description]), grenadeModels[grenade]]

/** The seconds he stands holding his grenade up before he throws it, long enough to be felled first. */
export const windup = 1

/**
 * A `bomber`, one of `bombers` or a level's own of their shape, crouched where `options` put him, as his body's, who
 * rises, holds his grenade up for `windup` seconds and throws it where the nearest of `targets` in his throw will be
 * when it comes down, a train passing below or a man walking: his fuse burnt down in his hand, it bursts as it lands,
 * on `landOn(x, z)`, the ground or a wagon's floor, calling `onBurst(point)`. Gives his body, the controller that
 * throws, and the parts the scene adds: his model, his hand and its grenade, and their views.
 */
export default function makeBomber({ description, grenade }, { targets, onBurst, landOn, ...options }) {
  const { body, model } = makeCharacter(description, options)
  body.crouched = true
  const hand = new GrenadeHand(body, { kind: grenades[grenade], onBurst, groundAt: landOn, cooked: true })
  return { body, controller: new Grenadier(hand, targets, { windup, lead: true }),
    parts: [model, hand, hand.grenade, new GrenadeModel(hand.grenade, { model: grenadeModels[grenade] }),
      new GrenadeInHand(hand, model.mesh, grenadeModels[grenade])] }
}
