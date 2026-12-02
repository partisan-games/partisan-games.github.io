import { burstOf, isBurst, stanceOf } from './burstClip.js'
import { isStill, sourceOfStill, stillOf } from './stillClip.js'

/** The clip a model's motion `name` is made of, or `name` if it is a clip of its own. */
export const sourceOf = name => isBurst(name) ? stanceOf(name) : isStill(name) ? sourceOfStill(name) : name

/** `clips` with the ones made of them that `names` name. */
export const withMadeClips = (clips, names) => [...clips, ...[...new Set(names)].filter(name => sourceOf(name) !== name)
  .map(name => {
    const source = clips.find(clip => clip.name === sourceOf(name))
    return isBurst(name) ? burstOf(name, source) : stillOf(name, source)
  })]
