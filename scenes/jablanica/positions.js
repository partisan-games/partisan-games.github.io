import { infantryWeapons } from '/core3d/actor/derived/ww2/partisanLooks.js'
import { faceSequence } from '/core3d/actor/looks/lookBook.js'
import { danica, wornModels } from '/core3d/actor/derived/ww2/PartisanWomen.js'
import { inFigureLook } from '/core3d/actor/derived/ww2/partisanFigure.js'

const figureOf = faceSequence()

// a fighter at a post fires and falls by the rifleman's clips (InfantryFighter), so a woman's own never load
const withoutClips = model => ({ ...model, animDict: {} })

/** Danica at her post in her look `lookId`, with her rifle as she holds it, or `weapon` of `infantryWeapons`. */
const womanAtPost = (lookId, weapon = { ...infantryWeapons.rifle, model: danica.description.twoHandedWeapon }) =>
  ({ model: withoutClips(danica.description.model), dress: inFigureLook(danica, figureOf('danica', lookId)).description.dress, weapon })

// three of the eleven are women (owner, 2026-12-02), on one body; the men are Koča and the worker, who also serve the
// gun (Crew), so no third man's body is seen (owner, 2026-12-19)
/** What the women at their posts need loaded. */
const womenModels = [withoutClips(danica.description.model), danica.description.twoHandedWeapon, ...wornModels([danica])]

// the men differ by look, face and gun (owner, 2026-12-19)
export const positions = [
  { x: -7.5, z: .4, cover: 'logs', fighters: [
    figureOf('koca', 'pixel-art'),
    womanAtPost('braon-pantalone'),
  ] },
  { x: 7.1, z: .15, cover: 'stone', fighters: [
    { ...figureOf('worker', 'teget'), weapon: infantryWeapons.mg },
    womanAtPost('braon-pantalone'),
  ] },
  { x: -6.5, z: -1.8, cover: 'stone', fighters: [
    figureOf('worker', 'plava'),
    figureOf('koca', 'strelac'),
  ] },
  { x: 4.8, z: -2.6, cover: 'logs', fighters: [
    figureOf('koca', 'strelac'),
    // in pixel art, as with the Berthier gone the three Kočas with a rifle differ only by look and face (owner, 2026-12-20)
    figureOf('koca', 'pixel-art'),
  ] },
  { x: -4.45, z: -2.85, cover: 'logs', fighters: [
    { ...figureOf('worker', 'smedja'), weapon: infantryWeapons.rifle },
    womanAtPost('braon-pantalone', infantryWeapons.mp40),
  ] },
  // a rifleman beside the gun, behind logs too, so every fighter keeps under cover (owner)
  { x: -2.25, z: -.35, cover: 'logs', fighters: [{ ...figureOf('worker', 'zelenkasti'), weapon: infantryWeapons.rifle }] },
]

const womenFiles = new Set([danica.description.model.file])
/** What the fighters at their posts need loaded: the women's models, and each man's figure and gun. */
export const models = [...new Set([...womenModels, ...positions.flatMap(({ fighters }) => fighters)
  .filter(({ model }) => !womenFiles.has(model.file)).flatMap(({ model, weapon }) => [model, weapon.model])])]
