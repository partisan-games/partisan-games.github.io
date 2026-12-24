import { berthier, bren, c96, luger, mg34, mg42, mosinNagant, mp40, revolver, rifle, sten, waltherPp } from '/core3d/actor/weaponModels.js'

/**
 * The guns of the armies' standard packages, each its model of `weaponModels`, its `firearm` of `weaponStatistics`, by
 * which it is also known (`id`), and its name; the rifle is the Kar98k of either army.
 */
const gun = (model, firearm, name) => ({ id: firearm.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`), name, model, firearm })
const guns = Object.fromEntries([
  gun(rifle, 'kar98k', 'Kar98k'),
  gun(berthier, 'berthier', 'Berthier'),
  gun(mosinNagant, 'mosinNagant', 'Mosin-Nagant'),
  gun(mp40, 'mp40', 'MP40'),
  gun(sten, 'sten', 'Sten'),
  gun(mg42, 'mg42', 'MG 42'),
  gun(mg34, 'mg34', 'MG 34'),
  gun(bren, 'bren', 'Bren'),
  gun(luger, 'luger', 'Parabellum'),
  gun(revolver, 'nagant', 'Nagan'),
  gun(c96, 'c96', 'Mauser C96'),
  gun(waltherPp, 'waltherPp', 'Walther PP'),
].map(each => [each.firearm, each]))

/**
 * The guns every partisan can hold, of the weapons of the NOB (docs/IGRE.md#oruzje-nob): the captured
 * German, the Yugoslav army's stores, the Allied drops and the Soviet aid (owner, 2026-12-06).
 */
export const partisanGuns = ['kar98k', 'berthier', 'mosinNagant', 'mp40', 'sten', 'mg42', 'mg34', 'bren', 'luger',
  'nagant'].map(firearm => guns[firearm])

/**
 * Tito's guns: the partisans' after his own Walther PP, the lighter of the two pistols that fit his holster, and his
 * Mauser C96 (owner).
 */
export const titoGuns = [guns.waltherPp, guns.c96, ...partisanGuns]

/** The guns every German soldier can hold (owner, 2026-12-06). */
export const germanGuns = ['kar98k', 'mp40', 'mg34', 'mg42', 'luger'].map(firearm => guns[firearm])

/** The guns of `pack`, the one of the same model as `own`, the gun a character holds, first. */
export const ownFirst = (pack, own) => {
  const first = pack.find(({ model }) => model.file === own?.file)
  return first ? [first, ...pack.filter(each => each !== first)] : pack
}
