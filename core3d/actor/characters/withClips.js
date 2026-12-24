import { playing } from './armedWith.js'
import { isBurst } from './burstClip.js'
import { falls } from './falls.js'

/** The clips of a guard or a patrol the computer leads: it stands, walks, runs and fires, and is hit and falls. */
export const guardClips = ['idle', 'walk', 'run', 'attack', 'hit', 'dead']
/** The clips of a soldier the computer leads in a fight, who also crouches and fires crouched behind cover. */
export const fighterClips = [...guardClips, 'crouch', 'crouchAttack']

/**
 * A character's `description` that loads and plays only the clips of its `animDict` named in `names`, for a game that
 * uses no other: a game loads only the animations it uses (owner, 2026-11-30). Its model keeps its file, so every
 * description with the same clips loads it once.
 */
export default function withClips(description, names) {
  const only = dict => dict && Object.fromEntries(Object.entries(dict).filter(([name]) => names.includes(name)))
  return { ...description, animDict: only(description.animDict),
    model: { ...description.model, animDict: only(description.model.animDict) } }
}

/** What to load for the characters of `descriptions`: each one's model and the weapons it holds, each once. */
export const modelsOf = descriptions => [...new Set(descriptions.flatMap(({ model, twoHandedWeapon, rightHandWeapon }) =>
  [model, twoHandedWeapon, rightHandWeapon].filter(Boolean)))]
/** A game's infantry share their relaxed rifle stance, upright run and standing falls; bespoke firing poses stay. */
export function infantryClips(description) {
  const gun = description.twoHandedWeapon
  if (!gun?.carries?.includes('longGun')) return description
  const { animDict } = description
  const clips = { run: 'Rifle Run', dead: falls.standing }
  // A burst authored from a particular stance must keep that stance and its fitted hands.
  if (!gun.carries.includes('machineGun') && !isBurst(animDict.attack)) clips.idle = 'Rifle Idle'
  return playing(description, Object.fromEntries(Object.entries(clips).filter(([state]) => state in animDict)))
}

