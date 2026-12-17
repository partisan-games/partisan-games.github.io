import { loadModel } from '/core3d/loaders.js'
import { shareCache } from '/core/sharedCaches.js'

/**
 * Prepared models, shared by every game on the page. A model module only describes its model;
 * the model loads on the first request, never on import, and every later request gets the same load.
 * A failed load is forgotten, so the next request tries again.
 *
 * The cache keeps a prepared model while a game uses it: once the next game has asked for all it needs, the models
 * it did not ask for are forgotten, and a game that wants one again loads it again. Instances are clones in a game's
 * scene, and `Scene3D.disposeScene` frees what they hold on the graphics card.
 */
const loads = new Map()
const loaded = new Map()
/** The game that last asked for each model, counted from the page's first. */
const askedIn = new Map()
let game = 0

shareCache({
  opening: () => game++,
  opened: () => {
    for (const [key, asker] of askedIn) if (asker < game) {
      askedIn.delete(key)
      loads.delete(key)
      loaded.delete(key)
    }
  },
})

// the whole description: one file prepared at two sizes (a propeller on different planes) is two models
const keyOf = model => JSON.stringify(Object.keys(model).sort().map(key => [key, model[key]]))

/** Loads once: every later request of the same description gets the same load. */
export function requestModel(model) {
  const key = keyOf(model)
  askedIn.set(key, game)
  if (!loads.has(key)) {
    const load = loadModel({ ...model }) // loadModel rewrites the file of the object it gets
      .then(mesh => {
        // a load forgotten while it ran serves only those who awaited it
        if (loads.get(key) === load) loaded.set(key, mesh)
        return mesh
      }, error => {
        if (loads.get(key) === load) loads.delete(key)
        throw error
      })
    loads.set(key, load)
  }
  return loads.get(key)
}

export const requestModels = models => Promise.all(models.map(requestModel))

/** The prepared mesh of a model that has finished loading; a class constructor clones it. */
export function loadedModel(model) {
  const mesh = loaded.get(keyOf(model))
  if (!mesh) throw new Error(`Model ${model.prefix ?? ''}${model.file} is used before it has loaded; await requestModel() in init()`)
  return mesh
}
