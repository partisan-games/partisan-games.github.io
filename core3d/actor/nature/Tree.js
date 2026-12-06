import { Color } from 'three'
import { loadedModel } from '/core3d/assets/models.js'

/** Trees of the countryside, each its model at its real `size`, its height in metres; no part of a tree moves. */
export const trees = {
  linden: { name: 'Lipa', model: { file: 'nature/trees/linden.glb', size: 12, fitVisible: true, mergeStill: true } },
  oak: { name: 'Hrast', model: { file: 'nature/trees/oak.glb', size: 10, fitVisible: true, mergeStill: true } },
  'burnt-oak': { name: 'Nagoreli hrast', model: { file: 'nature/trees/burnt-oak.glb', size: 7, fitVisible: true, mergeStill: true } },
  broadleaf: { name: 'Listopadno drvo', model: { file: 'nature/trees/broadleaf/model.glb', size: 10, fitVisible: true, mergeStill: true } },
  'young-broadleaf': { name: 'Mlado listopadno drvo', model: { file: 'nature/trees/young-broadleaf/model.glb', size: 7, fitVisible: true, mergeStill: true } },
  'lowpoly-round': { name: 'Okruglo drvo low poly', model: { file: 'nature/trees/lowpoly-round/model.glb', size: 8, fitVisible: true, mergeStill: true } },
  'lowpoly-crowns': { name: 'Drvo sa tri krošnje low poly', model: { file: 'nature/trees/lowpoly-crowns/model.glb', size: 8, fitVisible: true, mergeStill: true } },
  'lowpoly-dead': { name: 'Suvo drvo low poly', model: { file: 'nature/trees/lowpoly-dead/model.glb', size: 8, fitVisible: true, mergeStill: true } },
  'lowpoly-fir': { name: 'Jela low poly', model: { file: 'nature/trees/lowpoly-fir/model.glb', size: 12, fitVisible: true, mergeStill: true } },
  'painted-pine': { name: 'Jelka', model: { file: 'nature/trees/painted-pine/model.glb', size: 12, fitVisible: true, mergeStill: true } },
  'painted-broadleaf': { name: 'Slikano listopadno drvo', model: { file: 'nature/trees/painted-broadleaf/model.glb', size: 9, fitVisible: true, mergeStill: true } },
  'willow-15': { name: 'Vitka vrba', model: { file: 'nature/trees/willow-15/model.glb', scale: 1, mergeStill: true } },
  'willow-04': { name: 'Niska vrba', model: { file: 'nature/trees/willow-04/model.glb', scale: 1, mergeStill: true } },
  'willow-06': { name: 'Visoka vrba', model: { file: 'nature/trees/willow-06/model.glb', scale: 1, mergeStill: true } },
  'willow-11': { name: 'Razgranata vrba', model: { file: 'nature/trees/willow-11/model.glb', scale: 1, mergeStill: true } },
}

/**
 * The shades of the low poly firs, as the old firs had (owner): a green of `hue` and `lightness` within these ranges,
 * over the green in their middle, multiplies a fir's own colours.
 */
export const firShades = { hue: [.25, .35], lightness: [.2, .45] }
const middle = new Color().setHSL(.3, .5, .325)

/** The shade of `firShades` of `hue` and `lightness`, into `color`: white in their middle. */
export function shadeOf(hue, lightness, color = new Color()) {
  color.setHSL(hue, .5, lightness)
  return color.setRGB(color.r / middle.r, color.g / middle.g, color.b / middle.b)
}

/** What to load; a game awaits requestModels(models) before it plants a tree. */
export const models = Object.values(trees).map(({ model }) => model)

/** A tree of `kind`, one of `trees`, standing on the ground at its trunk, in its own colours or those times `shade`. */
export default class Tree {
  constructor(kind, { shade } = {}) {
    this.kind = kind
    this.mesh = loadedModel(trees[kind].model).clone(true)
    if (shade) this.mesh.traverse(part => {
      if (!part.material) return
      part.material = part.material.clone()
      part.material.color.multiply(shade)
    })
    // a toon scene's outline would draw each leaf card whole, as a black patch, for it knows no cut-out
    this.mesh.traverse(part => {
      if (part.material?.alphaTest) part.material.userData.outlineParameters = { visible: false }
    })
  }
}
