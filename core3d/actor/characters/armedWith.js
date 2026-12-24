import { clipHands, heldStates } from './clipHands.js'

/** `dict` of clips with `clips` in place of any of the same name, and without the states `clips` gives none (null). */
const merged = (dict, clips) => Object.fromEntries(Object.entries({ ...dict, ...clips }).filter(([, clip]) => clip !== null))

/** `description` whose model and its own clips both play `clips` too, in place of any of the same name. */
export const playing = (description, clips) => ({ ...description, animDict: merged(description.animDict, clips),
  model: { ...description.model, animDict: merged(description.model.animDict, clips) } })

/**
 * How anyone stands, walks, runs and falls with bare hands, in the clips every 3D soldier shares (owner, 2026-12-02);
 * `Walking` walks with a rifle aimed.
 */
export const bareHandClips = { idle: 'Standing Idle', walk: 'Walk', run: 'Running', dead: 'Dying' }

/**
 * How one whose own clips do not fit a gun's hold, or who has none, carries it, by the hold (`clipHands`) it is carried
 * in first: a long gun as a rifleman, a pistol down at his side as with bare hands; a state of neither is left out.
 */
const carriedAs = {
  longGun: { idle: 'Rifle Idle', walk: 'Rifle Walk', run: 'Rifle Run', attack: 'Firing Rifle', crouch: 'Crouching Idle',
    crouchAttack: 'Fire Rifle Crouch' },
  pistol: { idle: bareHandClips.idle, walk: bareHandClips.walk },
}

/** The clips of `body` for `gun`: those it brings, then the body's own that fit it, else as `carriedAs` has them. */
function clipsFor(body, gun) {
  const standard = carriedAs[gun.carries[0]] ?? {}
  const unfit = heldStates.filter(state => body.animDict?.[state] && !gun.carries.includes(clipHands[body.animDict[state]]))
  const missing = Object.keys(standard).filter(state => !body.animDict?.[state])
  return { ...Object.fromEntries([...unfit, ...missing].map(state => [state, standard[state] ?? null])), ...gun.clips }
}

/**
 * `description` holding `gun` of `weaponModels`: in both hands if it has a hold, else in the right, the other gun put
 * down. The clips the gun brings take the place of the character's own, in its model too, which loads them, and so do
 * those of `carriedAs` where its own do not fit it; the firearm and sound it brings those of the character (owner,
 * 2026-12-02).
 */
export default function armedWith(description, gun) {
  // one armed already puts down the gun he holds first, and stands, moves and fires as his own again
  const { unarmed } = description
  const body = unarmed ? { ...playing(description, unarmed.clips), ...unarmed.own } : description
  const { firearm = body.firearm, attackSound = body.attackSound } = gun
  const clips = clipsFor(body, gun)
  const [hands, other] = gun.hold ? ['twoHandedWeapon', 'rightHandWeapon'] : ['rightHandWeapon', 'twoHandedWeapon']
  const own = Object.fromEntries(['twoHandedWeapon', 'rightHandWeapon', 'firearm', 'attackSound'].map(key => [key, body[key]]))
  const ownClips = Object.fromEntries(Object.keys(clips).map(state => [state, body.animDict?.[state] ?? null]))
  return { ...playing(body, clips), firearm, attackSound, [hands]: gun, [other]: undefined, unarmed: { own, clips: ownClips } }
}

/**
 * The second into the throw each kind of grenade leaves the hand from: a spoon grenade whole, its pin pulled with the
 * teeth first; a stick grenade, which has no pin, after the hand has been at the mouth; a Molotov cocktail later still
 * (owner, 2026-11-30).
 */
const throwStarts = { spoon: 0, stick: 1, molotov: 1.2 }

/**
 * `description` carrying grenades of `kind`, which it throws as its `throw`, whatever it holds (owner, 2026-12-02); a
 * body's `GrenadeHand` lets them go.
 */
export function withGrenades(description, kind) {
  const thrown = playing(description, { throw: 'Toss Grenade' })
  const start = throwStarts[kind]
  if (!start) return thrown
  return { ...thrown, model: { ...thrown.model, clipStarts: { ...thrown.model.clipStarts, 'Toss Grenade': start } } }
}
