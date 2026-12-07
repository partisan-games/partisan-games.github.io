import { Color, Group, InstancedMesh, MathUtils, Matrix4, Object3D } from 'three'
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

/** The fir the woods of the games are planted with (owner, 2026-12-06). */
export const woodFir = 'lowpoly-fir'

/**
 * Firs of the woods at `places`, each of its own height, turn and shade of `firShades`, as one batch of copies for each
 * part, so a piece of wood is a few draws. Their model is loaded.
 */
export function plantedFirs(places) {
  const group = new Group()
  const tree = new Object3D(), matrix = new Matrix4()
  const model = loadedModel(trees[woodFir].model)
  model.updateMatrixWorld(true)
  const parts = []
  model.traverse(part => {
    if (part.isMesh) parts.push(part)
  })
  const batches = parts.map(part => {
    const batch = new InstancedMesh(part.geometry, part.material, places.length)
    batch.castShadow = true
    group.add(batch)
    return batch
  })
  const { hue, lightness } = firShades, tint = new Color()
  places.forEach(({ x, y, z }, i) => {
    shadeOf(MathUtils.randFloat(...hue), MathUtils.randFloat(...lightness), tint)
    batches.forEach(batch => batch.setColorAt(i, tint))
    tree.position.set(x, y, z)
    tree.rotation.y = Math.random() * Math.PI * 2
    tree.scale.setScalar(MathUtils.randFloat(.5, 1.8))
    tree.updateMatrix()
    parts.forEach((part, k) => batches[k].setMatrixAt(i, matrix.multiplyMatrices(tree.matrix, part.matrixWorld)))
  })
  for (const batch of batches) batch.computeBoundingSphere()
  return group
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
