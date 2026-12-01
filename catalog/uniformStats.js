/** What may tell how the shown look is equipped, the chosen look before the story it varies. */
export function lookOwners(story, look) {
  const view = typeof look?.value === 'string' ? story.artViews?.[look.value] : null
  return [look, look?.value, view, look?.block?.description, story, story.art, story.block?.description]
    .filter(owner => owner && typeof owner === 'object')
}

/** Choose one complete outfit record; never inherit an old unit when a different uniform is selected. */
export function selectedUniform(story, look) {
  const owner = lookOwners(story, look).find(owner => Object.hasOwn(owner, 'uniform'))
  return owner ? owner.uniform : null
}

/** The rows of the catalog's Info about the clothes of the shown look, after those of its body. */
export function uniformRows(story, look) {
  const uniform = selectedUniform(story, look)
  if (!uniform) return []
  return [['Uniforma', uniform.name], ['Vojska / formacija', uniform.army], ['Rod', uniform.branch],
    ['Jedinica', uniform.unit], ['Moguće jedinice', uniform.candidates]].filter(([, value]) => value)
}
