import { salute } from '/core3d/actor/characters/salute.js'
import { requestModels } from '/core3d/assets/models.js'
import withClips, { modelsOf } from '/core3d/actor/characters/withClips.js'
import { bareHandClips } from '/core3d/actor/characters/armedWith.js'
import { labourClips, poseClips } from '/core3d/actor/characters/poses.js'
import { description as partisan } from '/core3d/actor/derived/ww2/Partisan.js'
import { description as resistanceFighter } from '/core3d/actor/derived/ww2/ResistanceFighter.js'
import { description as partisanLowpoly } from '/core3d/actor/derived/ww2/PartisanLowpoly.js'
import { description as sovietPartisan } from '/core3d/actor/derived/ww2/SovietPartisan.js'
import { figureOf as bookFigure, lookBook } from '/core3d/actor/looks/lookBook.js'
import { danica, jela, mira, wornModels, zora } from '/core3d/actor/derived/ww2/PartisanWomen.js'
import { defence } from './defence.js'
import { models as enemyModels, modelsOf as enemyModelsOf } from './enemies.js'
import { ostrelj, poses } from './settings.js'

/**
 * The clips of the riders' work at the felled fir, by their animation files: running there and back with bare hands,
 * their guns left on the wagon (owner), pushing it, and climbing back aboard.
 */
const workClips = { run: bareHandClips.run, ...labourClips }

/** A description that also has the clips of every pose and of the work, under their names. */
const posing = description => {
  const animDict = { ...description.animDict, ...poseClips, ...salute, ...workClips }
  return { ...description, animDict, model: { ...description.model, animDict } }
}
/**
 * The clips the men play from the picture's first frame: standing, walking aboard and their resting poses, and the
 * shot and the crouch, which come with the model ([laterClips](../../core3d/actor/characters/laterClips.js)); and,
 * as the first ambush fires at the riders some seconds into the ride, being hit and falling.
 */
const startClips = ['idle', 'crouch', 'walk', 'attack', 'sit', 'sitGun', 'ground', 'lie', 'hit', 'dead']
/**
 * The first ambush, some seconds into the ride, which loads before it with its men (owner: what fights from the
 * start loads before it).
 */
export const firstGroup = defence.groups[0]
export const firstGroupModels = [...new Set(firstGroup.men.flatMap(enemyModelsOf))]
/**
 * What loads after them, in the background (`loadLater`): the farewell, played only once the train leaves, and the
 * fight past the first ambush: the work at the felled fir and the other enemies.
 */
export const later = {
  farewell: { clips: ['salute', 'yell', 'clap', 'fist', 'greet'] },
  fight: { clips: ['run', 'push', 'climb'], models: () => requestModels([...enemyModels]) },
}
/** The whole figure, with every clip the scene plays, of each figure the men load with only their first clips. */
export const wholeOf = new Map()
const fromStart = description => {
  const whole = posing(description), figure = withClips(whole, startClips)
  wholeOf.set(figure, whole)
  return figure
}
/**
 * Each look's man, by the model the look dresses, each model loaded once; and the look's gun, unless his pose has put
 * it down. A `woman` of the Partisans, a fifth to a quarter of them (owner, 2026-12-02), is in her own clothes, with
 * her own gun.
 */
// every man wears a look of the look book over his model's own clothes
const figures = new Map(Object.entries({ koca: partisan, worker: resistanceFighter, sava: partisanLowpoly, nikoletina: sovietPartisan })
  .map(([character, description]) => [character, fromStart(description)]))
const women = Object.fromEntries(Object.entries({ danica, jela, mira, zora }).map(([name, { description }]) =>
  [name, fromStart(description)]))
export const shownBy = ({ character, woman }) => woman ? women[woman] : figures.get(character)
export const figureOf = ({ character, look, woman }, pose = 'stand') => {
  const figure = shownBy({ character, woman })
  const gun = woman ? figure.twoHandedWeapon : bookFigure(character, look).weapon.model
  return { ...figure, twoHandedWeapon: poses[pose].unarmed ? undefined : gun }
}
/** The worker's faces of the look book: his own, Brka's moustache and the camp prisoners'. */
const workerFaces = lookBook.worker.options.find(({ id }) => id === 'face').choices.map(({ id }) => id)
/**
 * The face each man of `men` in the worker's clothes wears in turn, all of the worker's faces before one comes again
 * (owner), by the man.
 */
export function workerFacesOf(men) {
  const workers = men.filter(({ character }) => character === 'worker')
  return new Map(workers.map((man, order) => [man, workerFaces[order % workerFaces.length]]))
}
/** The men of the station, the riders first. */
const men = [...ostrelj.riders.flat(), ...ostrelj.escort, ...ostrelj.crowd, ostrelj.watcher]
export const facesOfMen = workerFacesOf(men)
/** The figures the men are, each once. */
export const shown = [...new Set(men.map(shownBy))]
/** The models the men of the station wear, each once: their figures, their looks' guns and the women's clothes. */
export const menModels = [...modelsOf(men.map(man => figureOf(man))), ...wornModels([danica, jela, mira, zora])]
