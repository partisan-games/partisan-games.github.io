import { mg42Detailed } from '/core3d/actor/weaponModels.js'
import dressNikoletina from './nikoletinaLook.js'

const animDict = {
  idle: 'Machine Gun Idle',
  walk: 'Machine Gun Walk',
  run: 'Rifle Run',
  attack: 'Gunplay',
  // crouched, as the escorts of a tank between shots (owner, 2026-11-28)
  crouch: 'Crouching Idle',
  crouchAttack: 'Fire Rifle Crouch',
  hit: 'Hit Reaction',
  dead: 'Dying',
}

const meshModel = { file: 'soviet-partisan.fbx', prefix: 'character/soldier/', animDict, angle: Math.PI, size: 1.8 }

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel, mg42Detailed]

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = { firearm: 'mg42', model: meshModel, animDict, twoHandedWeapon: mg42Detailed, dress: dressNikoletina,
  attackSound: 'rifle.mp3', body: { reach: 10 } }
