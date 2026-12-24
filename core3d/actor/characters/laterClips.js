import { loadedModel } from '/core3d/assets/models.js'
import { fittedClips, sharedClips } from '/core3d/loaders.js'
import { clipLengths } from './CharacterModel.js'

/** The clips of each prepared model asked for after it loaded, by name: one load for the page. */
const requests = new WeakMap()

/**
 * A move a body's other abilities are made from as it is made, which therefore comes with its model: a shot is timed
 * to its clip's recoil, and a crouch clip lets the body crouch.
 */
const madeWithBody = ['attack', 'attack2', 'crouchAttack', 'crouch']

/**
 * The clip `name` of the motions shared by the folder of `model`, which has loaded, loaded alone and once for the
 * page, fitted to its body as its own clips are: a game loads a move it plays only later in the game, while it is
 * played (owner). A failed load is forgotten, so the next request tries it again. Several names, as falls, load them
 * all, for each character to play one of.
 */
export function requestClip(model, name) {
  if (Array.isArray(name)) return Promise.all(name.map(one => requestClip(model, one)))
  if (!model.prefix) throw new Error(`${model.file} shares no motions with a folder`)
  const mesh = loadedModel(model)
  if (!requests.has(mesh)) requests.set(mesh, new Map())
  const clips = requests.get(mesh)
  if (!clips.has(name)) clips.set(name, sharedClips(model, [name])
    .then(loaded => fittedClips(mesh, [loaded.find(clip => clip.name === name)], model.motionHips)[0])
    .catch(error => {
      clips.delete(name)
      throw error
    }))
  return clips.get(name)
}

/**
 * Teaches a character, its `body` and the `model` that shows it, the `clip` of its move `state` once it has loaded,
 * in the middle of a game: until then the game does not ask for that move, and the character goes on as it was. Of
 * several clips, as falls, it learns one chosen for it alone.
 */
export function learnClip({ body, model }, state, clips) {
  if (madeWithBody.includes(state)) throw new Error(`${state} comes with the model, not later`)
  const choice = [clips].flat()
  const clip = choice[Math.floor(Math.random() * choice.length)]
  model.anim.addAction(state, clip)
  Object.assign(body.actions, clipLengths([clip], { [state]: clip.name }))
}
