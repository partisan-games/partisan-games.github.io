import Character from '/core/gameplay/bodies/characters/Character.js'
import { firearmOf } from '/core/gameplay/Firearm.js'
import { loadedModel } from '/core3d/assets/models.js'
import CharacterModel, { aimedAnimations, clipLengths, modelSize, shotMoments } from './CharacterModel.js'
import optimizeGeometry from '/core3d/assets/optimizeGeometry.js'
import { dressForGame } from './accessories.js'

export function makeCharacterBody(mesh, animDict, settings, options) {
  const actions = clipLengths(mesh.userData.animations ?? [], animDict)
  return new Character({ size: modelSize(mesh), actions, ...settings, ...options })
}

/**
 * A character from its module's `description`, once its models are loaded: a body as big as its model, its actions
 * as long as its clips, its `firearm`'s gun, whose shots leave at its clips' recoil, once held in the aim, and the model that shows it. `options` are the body's, as where it stands
 * and what it hits;
 * `impactAt` is the view's query for a bullet's mark on the world, and `ground` what its steps sound on.
 */
export default function makeCharacter({ model, animDict, firearm, twoHandedWeapon, rightHandWeapon, attackSound, attackProfile, flame, cannonFlash, raise, clipRaise, deathPose, dress, partMotion, fitWeaponAnimations, body: settings },
  { impactAt, ground, preview = false, ...options } = {}) {
  const mesh = loadedModel(model)
  const clips = mesh.userData.animations ?? []
  const animations = aimedAnimations(fitWeaponAnimations?.(clips, twoHandedWeapon, model) ?? clips, animDict)
  // one with a crouch clip can crouch
  const crouch = animations.some(clip => clip.name === animDict.crouch)
  const gun = firearm && firearmOf(firearm)
  const body = makeCharacterBody(mesh, animDict, settings,
    { ...crouch && { crouch: true }, ...gun && { gun, blowsAt: shotMoments(animations, animDict) }, ...options })
  const view = new CharacterModel(body, { mesh, animations, animDict, attackSound, attackProfile, flame, cannonFlash, raise, clipRaise, deathPose, impactAt, partMotion, ground,
    twoHandedWeapon, rightHandWeapon })
  if (preview) dress?.(view.mesh)
  else dressForGame(view.mesh, dress)
  // an imported figure splits a material into hundreds of runs, each a draw of its own
  optimizeGeometry(view.mesh)
  return { body, model: view }
}

export const makePreviewCharacter = (description, options) => makeCharacter(description, { ...options, preview: true })
