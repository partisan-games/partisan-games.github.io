import { salute } from '/core3d/actor/characters/salute.js'
import { requestModels } from '/core3d/assets/models.js'
import withClips, { infantryClips, modelsOf } from '/core3d/actor/characters/withClips.js'
import { bareHandClips } from '/core3d/actor/characters/armedWith.js'
import { labourClips, poseClips } from '/core3d/actor/characters/poses.js'
import { description as resistanceFighter } from '/core3d/actor/derived/ww2/ResistanceFighter.js'
import { description as sovietPartisan } from '/core3d/actor/derived/ww2/SovietPartisan.js'
import { figureOf as bookFigure, lookBook, faceIdsInTurn } from '/core3d/actor/looks/lookBook.js'
import { mira, wornModels } from '/core3d/actor/derived/ww2/PartisanWomen.js'
import { carrying, inLook } from '/core3d/actor/derived/ww2/partisanFigure.js'
import { mg34, mg42, rifle } from '/core3d/actor/weaponModels.js'
import { defence } from './defence.js'
import { models as enemyModels, modelsOf as enemyModelsOf } from './enemies.js'
import { ostrelj, poses } from './settings.js'

/**
 * The clips of the riders' work at the felled fir, by their animation files: running there and back with bare hands,
 * their guns left on the wagon (owner), pushing it, and climbing back aboard.
 */
const workClips = { run: bareHandClips.run, ...labourClips }

/**
 * A description that also has the clips of every pose and of the work, under their names, and the crouch a rider
 * holds his rifle aimed in between his shots (`crouchAim`, owner).
 */
const posing = description => {
  const animDict = { ...description.animDict, ...poseClips, ...salute, ...workClips, crouchAim: 'Crouch Rifle Aim' }
  return { ...description, animDict, model: { ...description.model, animDict } }
}
/**
 * The clips the men play from the picture's first frame: standing, walking aboard and their resting poses, and the
 * shot, crouched too, and the crouch, which come with the model ([laterClips](../../core3d/actor/characters/laterClips.js)); and,
 * as the first ambush fires at the riders some seconds into the ride, being hit and falling.
 */
const startClips = ['idle', 'crouch', 'crouchAim', 'walk', 'attack', 'crouchAttack', 'sit', 'sitGun', 'ground', 'lie', 'hit',
  'dead']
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
  const whole = posing(infantryClips(description)), figure = withClips(whole, startClips)
  wholeOf.set(figure, whole)
  return figure
}
/**
 * Each look's man, by the model the look dresses, each model loaded once; and the look's gun, unless his pose has put
 * it down. A `woman` of the Partisans, a fifth to a quarter of them (owner, 2026-12-02), is in her own clothes, with
 * her own gun.
 */
// every man wears a look of the look book over his model's own clothes; two men's bodies and one woman's, Mira in
// each of her looks, with a rifle as the woman on the platform had before her (owner, 2026-12-19)
const figures = new Map(Object.entries({ worker: resistanceFighter, nikoletina: sovietPartisan })
  .map(([character, description]) => [character, fromStart(description)]))
const miraWithRifle = carrying(mira, rifle)
const women = new Map(Object.keys(mira.looks).map(id => [id, fromStart(inLook(miraWithRifle, id).description)]))
const [firstLook] = women.keys()
/**
 * The game carries one machine gun, the MG 34, and one rifle, the lighter Kar98k: a look's MG 42 is swapped for it
 * (owner, 2026-12-20).
 */
const lighter = new Map([[mg42.file, mg34]])
const lighterGun = gun => gun && (lighter.get(gun.file) ?? gun)
export const shownBy = ({ character, woman, look = firstLook }) => woman ? women.get(look) : figures.get(character)
export const figureOf = ({ character, look, woman }, pose = 'stand') => {
  const figure = shownBy({ character, look, woman })
  const gun = lighterGun(woman ? figure.twoHandedWeapon : bookFigure(character, look).weapon.model)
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
const nextFace = faceIdsInTurn()
export const facesOfMen = new Map(men.map(man => [man, nextFace(man.woman ?? man.character, man.look)]))
/** The figures the men are, each once. */
export const shown = [...new Set(men.map(shownBy))]
/** The models the men of the station wear, each once: their figures, their looks' guns and the women's clothes. */
export const menModels = [...modelsOf(men.map(man => figureOf(man))), ...wornModels([mira])]
