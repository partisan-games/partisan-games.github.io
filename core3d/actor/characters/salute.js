/**
 * The military salute, a clip every 3D soldier's model can play, as all share one skeleton (owner, 2026-12-01). It is
 * not in any soldier's own clips, so a game loads it only when it asks for it: through `saluting`.
 */
export const salute = { salute: 'Salute' }

/** A character's `description` that can also salute: its body acts `salute`, which its model plays once. */
export function saluting(description) {
  const animDict = { ...description.animDict, ...salute }
  return { ...description, animDict, model: { ...description.model, animDict: { ...description.model.animDict, ...salute } } }
}

/** What to load for `models` once `description`, whose model is among them, has been made `saluting`. */
export const salutingModels = (models, description) =>
  models.map(model => model === description.model ? saluting(description).model : model)
