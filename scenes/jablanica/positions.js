import { infantryWeapons, riflemanModel, variants, workerFace } from '/core3d/actor/derived/ww2/partisanLooks.js'
import { kocaPortrait } from '/core3d/actor/derived/ww2/Partisan.js'
import { prisonerFaces } from '/core3d/actor/derived/ww2/Prisoner.js'
import dressNikoletina from '/core3d/actor/derived/ww2/nikoletinaLook.js'
import dressSutjeska from '/core3d/actor/derived/ww2/sutjeskaLook.js'
import { danica, milka, zora } from '/core3d/actor/derived/ww2/PartisanWomen.js'

/** A woman of the Partisans at her post, with her rifle as she holds it and what she wears. */
const womanAtPost = ({ description }) => ({ model: description.model, dress: description.dress,
  weapon: { ...infantryWeapons.rifle, model: description.twoHandedWeapon } })

// three of the eleven are women (owner, 2026-12-02)
const women = [danica, zora, milka]
/** What the women at their posts need loaded. */
export const models = women.flatMap(woman => woman.models)

// the men of one model each with another face (owner, 2026-12-05): Koča's portrait of 1943, a prisoner's face
export const positions = [
  { x: -7.5, z: .4, cover: 'logs', fighters: [
    { model: variants.strelac.model, weapon: variants.strelac.weapon, dress: dressSutjeska },
    womanAtPost(danica),
  ] },
  { x: 7.1, z: .15, cover: 'stone', fighters: [
    variants.mitraljezac,
    womanAtPost(zora),
  ] },
  { x: -6.5, z: -1.8, cover: 'stone', fighters: [
    variants.plava,
    variants.strelac,
  ] },
  { x: 4.8, z: -2.6, cover: 'logs', fighters: [
    { ...variants.strelac, dress: kocaPortrait },
    variants.smedja,
  ] },
  { x: -4.45, z: -2.85, cover: 'logs', fighters: [
    { ...variants.smedja, outfit: { [workerFace.slot]: prisonerFaces[0] } },
    womanAtPost(milka),
  ] },
  // a rifleman beside the gun, in the open
  { x: -2.25, z: -.35, fighters: [{ model: riflemanModel, weapon: infantryWeapons.rifle, dress: dressNikoletina }] },
]
