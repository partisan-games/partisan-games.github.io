import { coverSoldiers, modelsOf as soldierModels } from '/core3d/actor/soldiers/CoverSoldierModel.js'
import { bombers as bomberKinds, modelsOf as bomberModels } from '/core3d/actor/soldiers/Bomber.js'
import { modelsOf as minerModels } from '/core3d/actor/soldiers/Miner.js'
import { meshModel as lowpoly } from '/core3d/actor/derived/ww2/GermanLowpoly.js'
import { figureOf } from '/core3d/actor/looks/lookBook.js'
import { meshModel as simpleChetnik, subaraModel } from '/core3d/actor/derived/ww2/ChetnikLowpoly.js'

/** The model of `model` drawn as the simple German rifleman, or as the simple Chetnik of `file`, its clips the same. */
const simple = (model, { file } = lowpoly) => ({ ...model, file })
/** The simple German rifleman of the look book, in `look`, of the mountain troops, with his own or his younger `face`. */
const lowpolyDress = (look, face) => figureOf('germanLowpoly', look, { unit: 'brdske-jedinice', face }).dress
const fieldDress = lowpolyDress('feldgrau', 'prvobitno')

/**
 * The enemies are seen only from afar, from the train, so every one of them is a simple figure of some eight hundred
 * triangles (owner): the German rifleman, and the Chetnik in his šajkača, or in his šubara at a machine gun; the
 * soldiers who fight from cover, by `soldier` of the ambushes.
 */
export const soldiers = {
  german: { ...coverSoldiers.german, model: simple(coverSoldiers.german.model), dress: fieldDress },
  germanNest: { ...coverSoldiers.germanNest, model: simple(coverSoldiers.germanNest.model), dress: fieldDress },
  chetnik: { ...coverSoldiers.chetnik, model: simple(coverSoldiers.chetnik.model, simpleChetnik) },
  chetnikNest: { ...coverSoldiers.chetnikNest, model: simple(coverSoldiers.chetnikNest.model, subaraModel),
    dress: undefined },
}

/** The bombers on the rims of the cut, by `bomber` of the ambushes, as simple as the rest. */
export const bombers = {
  german: { ...bomberKinds.german, description: { ...bomberKinds.german.description,
    model: simple(bomberKinds.german.description.model), dress: fieldDress } },
  chetnik: { ...bomberKinds.chetnik, description: { ...bomberKinds.chetnik.description,
    model: simple(bomberKinds.chetnik.description.model, simpleChetnik) } },
}

/** What to load for `man` of the ambushes: a bomber, the miner and his charge, or a soldier who fights from cover. */
export const modelsOf = man => man.bomber ? bomberModels(bombers[man.bomber]) : man.miner ? minerModels(soldiers.german)
  : soldierModels(soldiers[man.soldier ?? 'german'])

/** What to load for the enemies: every soldier who fights from cover, the bombers and the miner's charge. */
export const models = [...new Set([...Object.values(soldiers).flatMap(soldierModels),
  ...Object.values(bombers).flatMap(bomberModels), ...minerModels(soldiers.german)])]

/**
 * The German riflemen of the ambushes are mountain troops, each in turn in his field uniform or his splinter smock,
 * and with his own face or his younger one, both faces before one comes again, so no two neighbours look alike.
 */
const germanDresses = [fieldDress, lowpolyDress('maskirna', 'mladji'), lowpolyDress('feldgrau', 'mladji'), lowpolyDress('maskirna', 'prvobitno')]
export const germanDressOf = index => germanDresses[index % germanDresses.length]
