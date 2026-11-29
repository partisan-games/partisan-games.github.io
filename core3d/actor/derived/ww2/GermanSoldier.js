import { rifle } from '/core3d/actor/weaponModels.js'
import { germanBlueGrey } from '/core/actor/uniforms.js'

const animDict = {
  idle: 'Rifle Aiming Idle',
  walk: 'Rifle Walk',
  run: 'Rifle Run Aim',
  attack: 'Firing Rifle',
  attack2: 'Fire Rifle Crouch',
  // a hit and a fall of their own, so the German rifleman does not react as every other soldier
  hit: 'Reaction',
  // as he waits behind cover in Drvar
  crouch: 'Crouching Idle',
  dead: 'Rifle Death',
}

/** The clips of the same rifleman fighting from cover, as Drvar's view of him plays them. */
export const coverClips = { run: 'Rifle Run', crouch: animDict.crouch, aim: animDict.idle, attack: animDict.attack, dead: 'Dying' }

/** The one German rifleman, loaded with the clips of both ways he fights. */
export const meshModel = { file: 'german-soldier.fbx', angle: Math.PI, prefix: 'character/soldier/', size: 1.8,
  animDict: { ...animDict, coverRun: coverClips.run, coverDead: coverClips.dead } }

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel, rifle]

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = { firearm: 'kar98k', uniform: germanBlueGrey, model: meshModel, animDict, twoHandedWeapon: rifle, attackSound: 'rifle.mp3' }

/**
 * The same rifleman with stick grenades, which he throws as his `special`, a body's `GrenadeHand` lets them go. The
 * throw begins after its first second, where the hand goes to the mouth to pull a pin with the teeth, as a spoon
 * grenade is set off and not a stick grenade (owner, 2026-11-30).
 */
const grenadierClips = { ...animDict, special: 'Toss Grenade' }
export const grenadierModel = { ...meshModel, animDict: { ...meshModel.animDict, special: grenadierClips.special },
  clipStarts: { [grenadierClips.special]: 1 } }
export const grenadier = { ...description, model: grenadierModel, animDict: grenadierClips }
