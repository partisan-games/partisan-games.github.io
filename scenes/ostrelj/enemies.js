import { coverSoldiers, modelsOf as soldierModels } from '/core3d/actor/soldiers/CoverSoldierModel.js'
import { bombers as bomberKinds, clips as bomberClips, modelsOf as bomberModels } from '/core3d/actor/soldiers/Bomber.js'
import withClips from '/core3d/actor/characters/withClips.js'
import { withGrenades } from '/core3d/actor/characters/armedWith.js'
import { description as chetnikModelDescription } from '/core3d/actor/derived/ww2/Chetnik.js'
import { modelsOf as minerModels } from '/core3d/actor/soldiers/Miner.js'
import { meshModel as lowpoly } from '/core3d/actor/derived/ww2/GermanLowpoly.js'
import { figureOf } from '/core3d/actor/looks/lookBook.js'
import { wearAccessory } from '/core3d/actor/characters/accessories.js'
import { description as chetnikLowpoly, headwearModel, meshModel as chetnikModel, sajkaca, subara }
  from '/core3d/actor/derived/ww2/ChetnikLowpoly.js'

/** The model of `model` drawn as the simple German rifleman, its clips the same. */
const simple = model => ({ ...model, file: lowpoly.file, forearmTwist: lowpoly.forearmTwist, ownPictures: lowpoly.ownPictures })
const simpleChetnik = (description, cap = sajkaca) => ({ ...description,
  model: { ...description.model, file: chetnikModel.file, scale: chetnikModel.scale, catalogId: chetnikModel.catalogId,
    forearmTwist: chetnikModel.forearmTwist, ownPictures: chetnikModel.ownPictures },
  dress: (mesh, textures) => {
    chetnikLowpoly.dress(mesh, textures)
    wearAccessory(mesh, cap)
  } })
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
  chetnik: simpleChetnik(coverSoldiers.chetnik),
  chetnikNest: simpleChetnik(coverSoldiers.chetnikNest, subara),
}

/**
 * The bombers on the rims of the cut, by `bomber` of the ambushes, as simple as the rest, and all throwing the one
 * grenade of the game, the German stick grenade (owner, 2026-12-20).
 */
export const bombers = {
  german: { ...bomberKinds.german, description: { ...bomberKinds.german.description,
    model: simple(bomberKinds.german.description.model), dress: fieldDress } },
  chetnik: { description: simpleChetnik(withClips(withGrenades(chetnikModelDescription, 'stick'), bomberClips)), grenade: 'stick' },
}

const withHeadwear = models => models.some(({ file, catalogId }) => file === chetnikModel.file && catalogId === chetnikModel.catalogId)
  ? [...models, headwearModel] : models

/** What to load for `man` of the ambushes: a bomber, the miner and his charge, or a soldier who fights from cover. */
export const modelsOf = man => withHeadwear(man.bomber ? bomberModels(bombers[man.bomber]) : man.miner ? minerModels(soldiers.german)
  : soldierModels(soldiers[man.soldier ?? 'german']))

/** What to load for the enemies: every soldier who fights from cover, the bombers and the miner's charge. */
export const models = [...new Set(withHeadwear([...Object.values(soldiers).flatMap(soldierModels),
  ...Object.values(bombers).flatMap(bomberModels), ...minerModels(soldiers.german)]))]

/**
 * The German riflemen of the ambushes are mountain troops, each in turn in his field uniform or his splinter smock,
 * and with his own face or his younger one, both faces before one comes again, so no two neighbours look alike.
 */
const germanDresses = [fieldDress, lowpolyDress('maskirna', 'mladji'), lowpolyDress('feldgrau', 'mladji'), lowpolyDress('maskirna', 'prvobitno')]
export const germanDressOf = index => germanDresses[index % germanDresses.length]
