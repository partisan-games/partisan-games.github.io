import { readdir } from 'node:fs/promises'
import { armyGroupOf, dimensionOf } from '/catalog/catalog.js'

/**
 * The catalogue's list without its stories' code: each kind with its subgroups, and each story with what the list, its
 * address and its search need, and where its module gives it, `module` and `export` and its place `at` there, so the
 * catalogue loads a story's code only once it is shown. `kinds` are those of `catalog/stories/index.js`.
 */
export async function buildStoryIndex(kinds) {
  const sources = []
  for (const file of (await readdir('catalog/stories')).filter(name => name.endsWith('.js') && name !== 'index.js')) {
    const module = `/catalog/stories/${file}`
    for (const [name, value] of Object.entries(await import(module)))
      if (Array.isArray(value)) value.forEach((story, at) => story?.create && sources.push({ module, export: name, at, story }))
  }
  // a story the list shows may be a copy that only adds its view: it keeps the name and the code of its source
  const sourceOf = story => {
    const found = sources.filter(({ story: own }) => own.create === story.create && own.name === story.name && own.id === story.id)
    if (found.length !== 1) throw new Error(`The story ${story.name} is found in ${found.length} places of catalog/stories`)
    return found[0]
  }
  const names = choices => choices?.map(({ name }) => ({ name }))
  return kinds.map(kind => ({
    id: kind.id, title: kind.title, subgroups: [...kind.subgroups],
    stories: kind.stories.map(story => {
      const { module, export: from, at } = sourceOf(story)
      const { model } = story
      if (model?.catalogId !== undefined && model.catalogId !== story.id)
        throw new Error(`Model "${model.file}" names catalogue entry "${model.catalogId}", but the story is "${story.id}"`)
      return {
        id: story.id, name: story.name, dimension: dimensionOf(story), catalogGroup: armyGroupOf(kind, story),
        view: story.view, artViews: story.artViews ? true : undefined, subgroup: story.subgroup,
        secondBand: story.secondBand, looks: names(story.looks), weapons: names(story.weapons),
        module, export: from, at, modelFile: model?.catalogId === undefined ? undefined : (model.prefix ?? '') + model.file,
        modelSize: model?.catalogId === undefined ? undefined : model.size,
      }
    }),
  }))
}
