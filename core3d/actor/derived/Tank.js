import renaultTracks from './RenaultTracks.js'
import tankCondition from './tankCondition.js'
import { hits, toughness } from '/core/gameplay/durability.js'
import { gunSounds } from '/core/actor/gunSounds.js'

const meshModel = { file: 'tank/renault-ft/model.glb', texture: 'vehicles/renault-ft-base.webp', size: 2.5 }

/** What to load; a game awaits requestModels(models) before it creates one of these. */
export const models = [meshModel]

/** Its report and flash coincide with the body's shot, the flash at the tip of its barrel wherever the turret turns it. */
export const description = { model: meshModel, animDict: {},
  partMotion: tankCondition(renaultTracks, 'vehicles/renault-ft-plates.webp'), deathPose: 'armor',
  attackSound: gunSounds.cannon.shot, attackProfile: 'cannon',
  cannonFlash: { muzzleNode: 'muzzle' },
  body: { speed: 2, ...toughness('lightTank'), damage: [hits.shell37.damage, hits.shell37.damage], reach: 40, strikeHeight: .78, strikeAhead: 1.486, actions: { attack: .8 } } }
