import { murgeInfantry, murgeMachineGunner } from '/core/actor/soldiers/uniforms.js'
import { italianBranches, italianFaces, italianKits, italianSoldier, italianWeapons } from '/core3d/actor/derived/ww2/italianLooks.js'
import { faceOption } from './faceOption.js'
import * as lowpoly from '/core3d/actor/derived/ww2/ItalianLowpoly.js'

/**
 * The Italian soldier of the Murge division, of a branch, face, kit and gun each chosen on its own (owner, 2026-12-03):
 * his one look is `make` of the values of these choices.
 */
const italian = {
  uniform: murgeInfantry,
  looks: [{ id: 'grigioverde', name: 'Grigioverde', uniform: murgeInfantry, ...italianSoldier(),
    make: ({ branch, face, kit, weapon }) => italianSoldier({ branch, face, kits: [kit], weapon }) }],
  // the badges first, then the face, as every soldier has them
  options: [
    // his branch, by the patches on his collar: the Murge regiments' infantry or its machine gun battalion
    { id: 'branch', name: 'Oznake', choices: [
      { id: 'pesadija', name: 'Pešadija', value: italianBranches.infantry },
      { id: 'mitraljeski-bataljon', name: 'Mitraljeski bataljon', value: italianBranches.machineGuns,
        uniform: { branch: murgeMachineGunner.branch, unit: murgeMachineGunner.unit } },
    ] },
    // his ten painted portraits
    faceOption(italianFaces.map((face, index) => ({ id: `lik-${index + 1}`, name: `Lice ${index + 1}`, value: face }))),
    { id: 'kit', name: 'Oprema', choices: Object.values(italianKits).map(kit => ({ id: kit.id, name: kit.name, value: kit })) },
    { id: 'weapon', name: 'Oružje', choices: [
      { id: 'kar98k', name: 'Kar98k', value: italianWeapons.rifle, firearm: 'carcanoM91' },
      { id: 'mab-38', name: 'MAB 38', value: italianWeapons.mp40, firearm: 'mab38' },
      { id: 'breda-30', name: 'Breda 30', value: italianWeapons.mg, firearm: 'breda30' },
    ] },
  ],
}

const italianLowpoly = {
  uniform: murgeInfantry,
  looks: [{ id: 'grigioverde', name: 'Grigioverde', uniform: murgeInfantry, model: lowpoly.meshModel,
    models: lowpoly.models, weapon: { model: lowpoly.description.twoHandedWeapon, firearm: 'carcanoM91' },
    dressOf: lowpoly.dressOf }],
  options: [faceOption([{ id: 'prvobitno', name: 'Prvobitno' }, ...lowpoly.faces])],
}

export default { italian, italianLowpoly }
