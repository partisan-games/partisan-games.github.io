import { workerCovered } from './ResistanceFighter.js'
import { falls } from '/core3d/actor/characters/falls.js'

const animDict = {
  idle: 'Warrior Idle',
  walk: 'Walk',
  dead: falls.standing,
}

/* MODEL DESCRIPTION: the scene awaits requestModels(models) before construction. */

// without the pictures his looks cover, as the fighter's body of the same file loads it, so the file is read once
export const model = { file: 'resistance-fighter/model.fbx', angle: Math.PI, animDict, prefix: 'character/soldier/', size: 1.8,
  missingPictures: workerCovered, mergeAlike: true }
export const models = [model]

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = { model, animDict, body: {} }
