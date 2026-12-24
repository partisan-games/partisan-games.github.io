import { loadedModel } from '/core3d/assets/models.js'

const wall = (name, kind) => ({ name, model: { file: `props/stone-walls/${kind}.glb`, scale: 1, receiveShadow: true } })

/** The dry stone walls of the JOD print set, whole and broken, each in metres, resting on the ground at its middle, along X. */
export const stoneWalls = {
  long: wall('Dug suvozid', 'long'),
  corner: wall('Ugao suvozida', 'corner'),
  short: wall('Kratak suvozid', 'short'),
  'long-end-broken': wall('Dug suvozid, srušen kraj', 'long-end-broken'),
  'corner-broken': wall('Srušen ugao suvozida', 'corner-broken'),
  'short-broken': wall('Kratak srušen suvozid', 'short-broken'),
}

export const models = Object.values(stoneWalls).map(({ model }) => model)

/** A dry stone wall of `kind` of `stoneWalls`. */
export default class StoneWalls {
  constructor(kind = 'short') {
    this.mesh = loadedModel(stoneWalls[kind].model).clone(true)
    this.mesh.name = 'StoneWall'
  }
}
