/** Separate models that share a factory. */
export function separateModels(story) {
  return story.looks.map((look, index) => {
    const base = { ...story }
    delete base.looks
    delete base.modelNames
    delete base.modelIds
    return { ...base, ...Object.hasOwn(look, 'uniform') && { uniform: look.uniform },
      game: look.game ?? story.game, id: story.modelIds?.[look.id] ?? (index ? `${story.id}-${look.id}` : story.id),
      name: story.modelNames?.[look.id] ?? look.name, ...look.catalogGroup && { catalogGroup: look.catalogGroup },
      create: (stage, way) => story.create(stage, way, look.value) }
  })
}
