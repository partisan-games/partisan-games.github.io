import { gameTitles } from '/games.js'
import weaponStatistics from '/data/weaponStatistics.json' with { type: 'json' }
import { partisanMixed, chetnikMixed, chetnikField, kocaUniform, savaUniform, germanField, germanMountain, waffenSSField, waffenSSGreatcoat,
  waffenSSGreatcoatCamouflage, waffenSSCamouflage, waffenSSOfficerGreatcoat, blackSS, waffenSSSnow,
  murgeInfantry, murgeMachineGunner } from '/core/actor/uniforms.js'
import { DoubleSide, MathUtils, NearestFilter, NearestMipmapLinearFilter } from 'three'
import Stage3D from '../Stage3D.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'
import soldierDress from '/core3d/actor/characters/soldierDress.js'
import { variants, regular, workerFace, workerCapSlot, workerCaps } from '/core3d/actor/derived/ww2/partisanLooks.js'
import { germanGuns, ownFirst, partisanGuns } from '/core3d/actor/derived/ww2/weaponPackages.js'
import { dressWorkerCap } from '/core3d/actor/derived/ww2/WorkerCap.js'
import { clipFor } from '/core3d/actor/characters/fall.js'
import { italianBranches, italianFaces, italianKits, italianSoldier, italianWeapons } from '/core3d/actor/derived/ww2/italianLooks.js'
import { poseSurrender, surrenderArms } from '/core3d/actor/characters/surrenderPose.js'
import { loadedModel, requestModels } from '/core3d/assets/models.js'
import optimizeGeometry from '/core3d/assets/optimizeGeometry.js'
import makeCharacter, { makeCharacterBody } from '/core3d/actor/characters/makeCharacter.js'
import { salute, saluting } from '/core3d/actor/characters/salute.js'
import Character from '/core/gameplay/bodies/characters/Character.js'
import CharacterModel from '/core3d/actor/characters/CharacterModel.js'
import * as workerPipeModule from '/core3d/actor/derived/ww2/WorkerPipe.js'
import * as chetnikModule from '/core3d/actor/derived/ww2/Chetnik.js'
import * as subaraModule from '/core3d/actor/derived/ww2/ChetnikSubara.js'
import * as germanFlameThrowerModule from '/core3d/actor/derived/ww2/GermanFlameThrower.js'
import * as germanMachineGunnerModule from '/core3d/actor/derived/ww2/GermanMachineGunner.js'
import * as germanMachineGunnerMG34Module from '/core3d/actor/derived/ww2/GermanMachineGunnerMG34.js'
import * as germanSoldierModule from '/core3d/actor/derived/ww2/GermanSoldier.js'
import * as germanLowpolyModule from '/core3d/actor/derived/ww2/GermanLowpoly.js'
import * as chetnikLowpolyModule from '/core3d/actor/derived/ww2/ChetnikLowpoly.js'
import { dressSSGunnerCamouflageOf, dressSSGunnerOf, dressSSGunnerSnowOf, gunnerFaces } from '/core3d/actor/derived/ww2/ssGunnerLook.js'
import { prinzEugen } from '/core3d/actor/derived/ww2/ssUnits.js'
import { mountainTroops, jaegerTroops } from '/core3d/actor/derived/ww2/heerUnits.js'
import { dressSSRiflemanCamouflageOf, dressSSRiflemanOf, dressSSRiflemanSnowOf, ssRiflemanFaces } from '/core3d/actor/derived/ww2/ssRiflemanLook.js'
import { dressSSOfficerOf } from '/core3d/actor/derived/ww2/ssOfficerLook.js'
import GrenadeHand, { grenades } from '/core/gameplay/bodies/characters/GrenadeHand.js'
import GrenadeModel, { grenadeModels } from '/core3d/actor/GrenadeModel.js'
import GrenadeInHand from '/core3d/actor/characters/GrenadeInHand.js'
import armedWith, { bareHandClips } from '/core3d/actor/characters/armedWith.js'
import * as naziAgentModule from '/core3d/actor/derived/ww2/NaziAgent.js'
import * as naziOfficerModule from '/core3d/actor/derived/ww2/NaziOfficer.js'
import * as partisanModule from '/core3d/actor/derived/ww2/Partisan.js'
import * as sutjeskaModule from '/core3d/actor/derived/ww2/sutjeskaLook.js'
import * as partisanLowpolyModule from '/core3d/actor/derived/ww2/PartisanLowpoly.js'
import shapeSavoBlouse from '/core3d/actor/derived/ww2/savoBlouse.js'
import * as resistanceFighterModule from '/core3d/actor/derived/ww2/ResistanceFighter.js'
import * as partisanWomen from '/core3d/actor/derived/ww2/PartisanWomen.js'
import { pixelArtMaps as vladoPixelArt, popVladoRecoloured } from '/core3d/actor/derived/ww2/PopVlado.js'
import { models as partisanCapModels, tuneWornCap, wearPartisanCap, wornCapName } from '/core3d/actor/derived/ww2/PartisanCap.js'
import { beltGrenadeName, tuneBeltGrenade } from '/core3d/actor/derived/ww2/BeltGrenade.js'
import { tuneWornPack, wearOwnPack, wornPackName } from '/core3d/actor/derived/ww2/CapturedPack.js'
import { spoonGrenadePlaces, spoonGrenades, withOwnAccessories } from '/core3d/actor/derived/ww2/accessoryPackages.js'
import { accessory, wearAccessory } from '/core3d/actor/characters/accessories.js'
import * as sSSoldierModule from '/core3d/actor/derived/ww2/SSSoldier.js'
import * as soldierModule from '/core3d/actor/derived/ww2/Soldier.js'
import * as sovietPartisanModule from '/core3d/actor/derived/ww2/SovietPartisan.js'
import * as nikoletinaModule from '/core3d/actor/derived/ww2/nikoletinaLook.js'
import * as workerModule from '/core3d/actor/derived/ww2/Worker.js'
import * as prisonerModule from '/core3d/actor/derived/ww2/Prisoner.js'
import Posture from '/core/gameplay/bodies/characters/Posture.js'
import * as tankModule from '/core3d/actor/derived/Tank.js'
import modelStatistics from '/data/modelStatistics.json' with { type: 'json' }
import * as hotchkissModule from '/core3d/actor/derived/Hotchkiss.js'

/** A character no game uses yet stays in the shared library, ready for one. */
const library = 'Zajednička biblioteka'
const kocaCamouflage = { ...kocaUniform, name: 'Maskirna bluza i braon pantalone, partizanska kapa' }
const nikoletinaClothes = { ...partisanMixed, name: 'Maslinasta bluza, braon pantalone i partizanska kapa' }
const workerClothes = { ...partisanMixed, name: 'Svetla radnička košulja, maslinaste pantalone i braon kapa' }
const { mountMetalPipe, pipeSwingModel, smoothPipeSwing } = workerPipeModule
const sutjeskaPixelMaps = {
  '_1___Default': 'partisan/sutjeska-pixel-art/uniform.webp',
  Tex_0534_0_dds: 'partisan/sutjeska-pixel-art/face.webp',
  Tex_0532_0_dds: 'partisan/sutjeska-pixel-art/eyes.webp',
}
const pixelOutfitLook = (maps, { useMapColors = false, bothSides = false, shape } = {}) => ({ id: 'pixel-art', name: 'Pixel art', value: { dress(mesh, textures) {
  shape?.(mesh)
  dressFighter(mesh, maps, textures)
  if (useMapColors || bothSides) mesh.traverse(part => {
    if (!part.isMesh) return
    for (const material of [].concat(part.material)) {
      if (!Object.hasOwn(maps, material.name)) continue
      if (useMapColors) material.color.setHex(0xffffff)
      if (bothSides) material.side = DoubleSide
    }
  })
  for (const file of Object.values(maps)) {
    const map = textures.get(file)
    if (!map) continue
    map.magFilter = NearestFilter
    map.minFilter = NearestMipmapLinearFilter
  }
} } })
const sutjeskaPixelLook = { ...pixelOutfitLook(sutjeskaPixelMaps), uniform: kocaCamouflage }
/** A list of a soldier's faces, `choices`, to wear on any of his looks. */
const faceOption = choices => ({ id: 'face', name: 'Lice', choices })
/** Koča's faces, on any of his clothes (owner, 2026-12-03): his own, or his pixel art portrait of 1943. */
const kocaFaces = faceOption([
  { id: 'osnovno', name: 'Osnovno' },
  { id: 'portret-1943', name: 'Portret 1943', value: partisanModule.kocaPortrait },
])
const savoPixelMaps = {
  'army.green': 'partisan-lowpoly/savo-pixel-art/uniform.webp',
  skin: 'partisan-lowpoly/savo-pixel-art/face.webp',
  brown: 'partisan-lowpoly/savo-pixel-art/hair-and-leather.webp',
  // the same trousers, with their folds, under either blouse
  'navy.blue': 'partisan-lowpoly/savo-pixel-art/trousers-folds.webp',
}
/**
 * Sava's pixel art clothes, `clothes` the maps by material in place of his olive ones: his blouse closed at the back,
 * and his clothes seen from both sides, as his sleeves open in a step (owner, 2026-12-03).
 */
const savaPixel = clothes => pixelOutfitLook({ ...savoPixelMaps, ...clothes },
  { useMapColors: true, bothSides: true, shape: shapeSavoBlouse }).value
const savoPixelLook = {
  id: 'maslinasta', name: 'Maslinasta', uniform: { ...savaUniform, name: 'Maslinasta bluza, sivosmeđe pantalone i partizanska kapa' },
  value: savaPixel({ 'army.green': 'partisan-lowpoly/savo-pixel-art/uniform-folds-back.webp' }),
}
const brownSavoLook = {
  id: 'smedji', name: 'Braon',
  uniform: { ...savaUniform, name: 'Braon bluza, sivosmeđe pantalone i partizanska kapa' },
  value: { ...savaPixel({ 'army.green': 'partisan-lowpoly/savo-pixel-art/uniform-brown-folds-back.webp' }),
    outfit: { avocado: variants.smedji.outfit.avocado } },
}
// his pixel art blouse in the project's SMB, of scripts/uniform_colors.py (owner, 2026-12-03)
const smbSavoLook = {
  id: 'smb', name: 'SMB', uniform: { ...savaUniform, name: 'SMB bluza, sivosmeđe pantalone i partizanska kapa' },
  value: savaPixel({ 'army.green': 'partisan-lowpoly/savo-pixel-art/uniform-smb-back.webp' }),
}
// his pixel art blouse, cap and trousers, with their folds, in the snow white of scripts/uniform_colors.py (owner,
// 2026-12-03)
const snowSavoLook = {
  id: 'snezna', name: 'Snežna', uniform: { ...savaUniform, name: 'Snežna uniforma: svetla bluza, pantalone i kapa iste boje' },
  value: { ...savaPixel({ 'army.green': 'partisan-lowpoly/savo-pixel-art/uniform-snow-back.webp',
    'navy.blue': 'partisan-lowpoly/savo-pixel-art/trousers-snow.webp' }), outfit: { avocado: variants.snezna.outfit.avocado } },
}
/** The partisan infantry looks by their clothes alone, as the gun is chosen apart from them. */
const outfitNames = {
  strelac: 'Braon', smedji: 'Braon bluza', mitraljezac: 'Teget pantalone', vuna: 'Braon',
  plava: 'Pixel plava', smedja: 'Pixel smeđa',
  oker: 'Oker', teget: 'Teget', ciglasti: 'Crvenkasta',
  zelenkasti: 'Zelenkasta', snezna: 'Snežna',
}
/** `maps` without a worker's face and cap, which are chosen apart; the same maps if they have neither, as a look is known by them. */
const withoutHead = maps => !maps || !(workerFace.slot in maps || workerCapSlot in maps) ? maps
  : Object.fromEntries(Object.entries(maps).filter(([slot]) => slot !== workerFace.slot && slot !== workerCapSlot))
/** The partisan infantry look `id` as the clothes alone, without the gun it was drawn with nor a worker's face and cap. */
const clothesOf = (id, { outfit, hatColor, dress, pixelMaps }) => ({ id, name: outfitNames[id],
  value: { outfit: withoutHead(outfit), hatColor, dress, pixelMaps: withoutHead(pixelMaps) } })

/** The guns of `pack`, an army's package, as a story offers them in any clothes, the one `description` holds first. */
const offered = (pack, description) => ownFirst(pack, description.twoHandedWeapon ?? description.rightHandWeapon)
  .map(gun => ({ id: gun.id, name: gun.name, value: gun, firearm: gun.firearm }))
/** `gun` of `weaponModels` as `description` holds it: by its own hold of it (`heldGuns`), or as its own gun, if either. */
const heldBy = (description, gun) => [...description.heldGuns ?? [], description.twoHandedWeapon]
  .find(own => own?.file === gun.file) ?? gun
const nikoletinaPixelLook = { ...pixelOutfitLook({ TexMap: 'soviet-partisan/nikoletina-pixel-art-clean.webp' },
  { useMapColors: true, shape: nikoletinaModule.default }), uniform: nikoletinaClothes, block: nikoletinaModule }
const nikoletinaGreyLook = {
  ...pixelOutfitLook({ TexMap: 'soviet-partisan/nikoletina-grey-pixel-art.webp' },
    { useMapColors: true, shape: nikoletinaModule.default }),
  id: 'siva-pixel-art', name: 'Siva · Pixel art',
  uniform: { ...partisanMixed, name: 'Siva vojnička bluza, tamne pantalone i siva kapa sa trobojkom i petokrakom',
    note: 'Boje i oznaka kape prema ilustraciji slovenačkog partizana 1942; postojeći kroj bluze i kape je sačuvan. Bez pripisivanja čina ili jedinice.',
    reference: { title: 'Siva partizanska odeća — ilustracija i opis oznaka', href: '../docs/references/ww2-yu/partizanske-uniforme/README.md' },
  },
}

/**
 * A story of a 3D character, with its model and weapon as its games have them. A 3D block needs its models loaded
 * before it is made. A character with a description is its body and model, with no controller, so a state it is set
 * to lasts until another is set; one without is still the earlier actor that the player leads.
 */
// the catalogue shows any soldier with bare hands too, saluting (owner, 2026-12-01)
const bareHandsClips = { ...bareHandClips, ...salute }
/** `description` standing at rest in the clip `idle`. */
const restingIn = (description, idle) => ({ ...description, animDict: { ...description.animDict, idle },
  model: { ...description.model, animDict: { ...description.model.animDict, idle } } })
/**
 * The catalogue's soldier of `description`: one who salutes, and, on a stage that asks for it, has bare hands, raised
 * as much as his figure sinks in their clips.
 */
function soldierOf(stage, description) {
  const soldier = saluting(description)
  if (!stage.bareHands) return soldier
  const clips = { ...bareHandsClips, idle: stage.idle ?? bareHandsClips.idle }
  return { ...soldier, animDict: clips, model: { ...soldier.model, animDict: clips },
    raise: soldier.model.bareHandsRaise ?? soldier.raise,
    firearm: undefined, twoHandedWeapon: undefined, rightHandWeapon: undefined, attackSound: undefined }
}
/** What to load for `models` once `description`, whose model is among them, is the catalogue's soldier on `stage`. */
const soldierModels = (stage, models, description) =>
  models.map(model => model === description.model ? soldierOf(stage, description).model : model)

/**
 * The gun in a figure's hands, moved along its barrel, up and aside, and turned as a plane turns, from where its points
 * and its own `hold.shift` put it, the hands staying where they are, to try how it is held (owner, 2026-12-02).
 */
const gunTuning = {
  id: 'oruzje', name: 'Oružje',
  // the gun it is for, as each is held its own way
  title: ({ weapon }) => weapon ? `Oružje (${weapon.name})` : 'Oružje',
  controls: [
    { key: 'along', name: 'Nazad–napred', value: 0, min: -.1, max: .1, step: .005 },
    { key: 'up', name: 'Visina', value: 0, min: -.05, max: .05, step: .002 },
    { key: 'aside', name: 'Bočno', value: 0, min: -.05, max: .05, step: .002 },
    // turned as a plane turns, in degrees: its muzzle up, to the left, and about its barrel, about its own axes
    { key: 'pitch', name: 'Nagib (°)', axis: 'X', value: 0, min: -30, max: 30, step: 1 },
    { key: 'yaw', name: 'Skretanje (°)', axis: 'Y', value: 0, min: -30, max: 30, step: 1 },
    { key: 'roll', name: 'Valjanje (°)', axis: 'Z', value: 0, min: -45, max: 45, step: 1 },
  ],
  apply(stage, values) {
    const grip = stage.children.find(child => child.anim?.grip)?.anim.grip
    if (!grip) return
    const held = grip.weapon.hold.shift ?? {}
    const angle = key => (held[key] ?? 0) + values[key] * Math.PI / 180
    const place = key => (held[key] ?? 0) + values[key]
    grip.shift({ along: place('along'), up: place('up'), aside: place('aside'),
      pitch: angle('pitch'), yaw: angle('yaw'), roll: angle('roll') })
  },
}

const character = (id, name, game, block, Character) => ({
  id, name, game, block, stage: Stage3D,
  // the gun in both hands, set by hand to try how it is held, of every soldier (owner, 2026-12-02)
  ...block.description?.twoHandedWeapon && { tuning: [gunTuning] },
  create: async stage => {
    // every soldier salutes here, though a game loads the salute only where it uses it (owner, 2026-12-01)
    await requestModels(block.description ? soldierModels(stage, block.models, block.description) : block.models,
      { parallelAnimations: true })
    if (block.description) {
      const { body, model } = makeCharacter(soldierOf(stage, block.description))
      stage.add(body, model)
      return body
    }
    const actor = new Character({ controller: null })
    stage.add(actor)
    return actor
  },
})

const plainWorker = character('radnik-3d', 'Radnik', library, workerModule)
const worker = {
  ...plainWorker,
  looks: [
    { id: 'original', name: 'Goloruk', value: 'unarmed' },
    { id: 'cev', name: 'Cev', value: 'pipe', block: workerPipeModule },
  ],
  async create(stage, way, equipment) {
    return (await makeWorker(stage, equipment)).body
  },
}

/**
 * The worker on the stage with his bare hands (`unarmed`), standing at rest in the clip `idle` or his own, or a metal
 * pipe (`pipe`), each with its own clips.
 */
async function makeWorker(stage, equipment, idle = workerModule.description.animDict.idle) {
  if (equipment === 'unarmed') {
    const description = restingIn(workerModule.description, idle)
    await requestModels([description.model], { parallelAnimations: true })
    const { body, model } = makeCharacter(description)
    stage.add(body, model)
    return { body, view: model }
  }
  await requestModels([pipeSwingModel], { parallelAnimations: true })
  const mesh = loadedModel(pipeSwingModel)
  const { animDict } = pipeSwingModel
  const swing = smoothPipeSwing(mesh.userData.animations)
  const animations = mesh.userData.animations.map(clip => clip.name === swing.name ? swing : clip)
  const body = makeCharacterBody(mesh, animDict, {}, { actions: { attack: swing.duration } })
  const view = new CharacterModel(body, { mesh, animations, animDict })
  mountMetalPipe(view.mesh, { tipLength: .32 })
  stage.add(body, view)
  return { body, view }
}

/**
 * Gives `body` on the stage, shown by `model`, a hand with grenades of a `kind` of `grenades`, whose model is loaded,
 * which it throws as its `throw`.
 */
function addGrenades(stage, body, model, kind) {
  const hand = new GrenadeHand(body, { kind: grenades[kind] })
  stage.add(hand, hand.grenade, new GrenadeModel(hand.grenade, { model: grenadeModels[kind] }),
    new GrenadeInHand(hand, model.mesh, grenadeModels[kind]))
}

/**
 * A soldier of `block` on the stage in `look`, holding its gun, a grenadier with grenades of `bomb`, wearing the
 * accessories `worn` but with bare hands, his `face` drawn over every look, if he has one chosen apart; one who
 * `surrenders` can surrender, as only the Italians of Jablanica do in a game (owner, 2026-11-29).
 */
async function createInfantry(stage, block, look, { bomb, worn = [], surrenders = false, face } = {}) {
  const grenadier = bomb && block.grenadier
  // he holds his look's gun, and stands, moves and fires as it brings
  const own = grenadier ?? block.description
  const gun = look?.weapon && heldBy(own, look.weapon.model)
  const soldier = soldierOf(stage, gun ? armedWith(own, gun) : own)
  // the saluting model in place of the plain one, not beside it: each is a whole model with its clips
  const models = [...block.models.filter(model => model !== block.description.model), soldier.model]
  await requestModels([...models, ...gun ? [gun] : [],
    ...grenadier ? [grenadeModels[bomb]] : [], ...worn.flatMap(accessory => accessory.models)], { parallelAnimations: true })
  const { body, model } = makeCharacter({ ...soldier, dress: undefined })
  if (grenadier && !stage.bareHands) addGrenades(stage, body, model, bomb)
  if (!stage.bareHands) for (const accessory of worn) wearAccessory(model.mesh, accessory)
  stage.add(body, model)
  if ('crouched' in body) await fallFromCrouch(body, model)
  const infantry = enableInfantryLooks(stage, model)
  if (face) {
    const { setLook } = stage
    stage.setLook = next => setLook({ ...next, dress(mesh, textures) {
      next?.dress?.(mesh, textures)
      face(mesh, textures)
    } })
  }
  if (!surrenders) {
    stage.setLook(look)
    return body
  }
  const arms = surrenderArms(model.mesh)
  let surrendered = false
  const act = body.act.bind(body)
  Object.defineProperty(body, 'acts', { value: [...body.acts, 'surrender'] })
  body.act = action => {
    if (action !== 'surrender') return surrendered ? undefined : act(action)
    surrendered = true
    infantry.unarm()
  }
  const { setLook } = stage
  stage.setLook = next => {
    setLook(next)
    if (surrendered) infantry.unarm()
  }
  stage.add({ update: () => surrendered && poseSurrender(model.mesh, model.mesh, arms) })
  stage.setLook(look)
  return body
}

const grenadeNames = { spoon: 'kašikara', stick: 'bomba s drškom' }

/**
 * Each grenade on a belt, `grenades` as `beltGrenades` takes them, hung farther round the waist, in degrees towards the
 * left, higher and farther from the waist, from where it is written, to try where it hangs (owner, 2026-12-02).
 */
const grenadeTunings = (grenades = []) => grenades.map(([kind], order) => ({
  id: `bomba-${order + 1}`, name: `Bomba ${order + 1} (${grenadeNames[kind]})`, accessory: `bomba-${order + 1}`,
  controls: [
    { key: 'around', name: 'Okolo struka (°)', value: 0, min: -90, max: 90, step: 1 },
    { key: 'above', name: 'Visina', value: 0, min: -.1, max: .1, step: .005 },
    { key: 'away', name: 'Od struka', value: 0, min: -.05, max: .05, step: .002 },
  ],
  apply(stage, { around, above, away }) {
    const hung = []
    stage.scene.traverse(object => {
      if (object.name === beltGrenadeName && object.userData.order === order) hung.push(object)
    })
    for (const grenade of hung) tuneBeltGrenade(grenade, { around: around * Math.PI / 180, above, away })
  },
}))

function infantryStory(id, name, game, block) {
  const uniform = block === partisanModule ? kocaUniform : block === partisanLowpolyModule ? savaUniform : partisanMixed
  const base = { ...character(id, name, [game, gameTitles('jablanica')].join(', '), block), uniform }
  const source = block.description.model
  // Sava is seen only in his pixel art clothes, not his own nor his own brown blouse, and Koča not in his model's own
  // camouflage (owner, 2026-12-03), and Nikoletina only in his pixel art clothes (owner, 2026-12-05)
  const baseLooks = block === resistanceFighterModule ? [{ id: 'original', name: 'Maskirna', uniform: workerClothes }] : []
  const story = {
    ...base,
    looks: [...baseLooks, ...Object.entries(variants)
      .filter(([, value]) => value.model.file === source.file && value.model.prefix === source.prefix)
      .filter(() => block !== sovietPartisanModule)
      .map(([id, value]) => ({ ...clothesOf(id, value), uniform: { ...uniform, name: value.uniform.name } }))],
    // one who throws spoon grenades holds his own gun and wears them on his belt, an accessory (owner, 2026-12-03)
    ...block.grenadier && { accessories: spoonGrenades },
    ...block === partisanModule && { lookOptions: [kocaFaces] },
    create: (stage, way, look, weapon, { face } = {}) => createInfantry(stage, block, weapon ? { ...look, weapon } : look,
      block.grenadier ? { bomb: 'spoon', worn: spoonGrenades, face } : { face }),
  }
  story.looks.sort((a, b) => Number(b.id === 'strelac') - Number(a.id === 'strelac'))
  if (block === partisanModule) story.looks.unshift(sutjeskaPixelLook)
  if (block === partisanLowpolyModule) {
    // SMB first, shown at first (owner, 2026-12-09)
    story.looks.unshift(smbSavoLook, savoPixelLook)
    story.looks.splice(story.looks.findIndex(look => look.id === 'smedji'), 1, brownSavoLook)
    story.looks.splice(story.looks.findIndex(look => look.id === 'snezna'), 1, snowSavoLook)
  }
  // the grey pixel art first, shown at first (owner, 2026-12-09)
  if (block === sovietPartisanModule) story.looks.unshift(nikoletinaGreyLook, nikoletinaPixelLook)
  for (const look of story.looks) if (!Object.hasOwn(look, 'uniform')) look.uniform = uniform
  return story
}

/** Shot while crouched, he falls from the crouch and lies there, as a fighter in a fort does in Jablanica. */
async function fallFromCrouch(body, model) {
  await requestModels([regular], { parallelAnimations: true })
  const recording = loadedModel(regular).userData.animations.find(clip => clip.name === regular.animDict.dead)
  const fall = model.anim.mixer.clipAction(clipFor(model.mesh, recording))
  const setState = body.setState.bind(body)
  body.setState = name => {
    if (name === 'dead' && body.crouched) model.anim.actions.dead = fall
    setState(name)
  }
}

function enableInfantryLooks(stage, { mesh, anim }) {
  const originalWeapon = anim.weapon
  const parts = []
  mesh.traverse(part => {
    if (part.isMesh) parts.push({ part, material: part.material, geometry: part.geometry.userData.source ?? part.geometry })
  })
  const textures = new Map()
  const originals = new Set(parts.flatMap(({ material }) => material))
  let equipment
  stage.setLook = look => {
    equipment?.removeFromParent()
    for (const { part, material, geometry } of parts) {
      for (const current of [].concat(part.material))
        if (!originals.has(current)) current.dispose()
      if (part.geometry !== geometry) part.geometry.dispose()
      part.material = material
      part.geometry = geometry
    }
    look?.dress?.(mesh, textures)
    dressFighter(mesh, look?.outfit, textures, look?.hatColor)
    if (look?.outfit === variants.strelac.outfit) sutjeskaModule.drawPartisanCapStar(mesh)
    equipment = look?.equip?.(mesh)
    // the gun it was made with, or none, whatever it wears
    anim.hold(originalWeapon)
    optimizeGeometry(mesh)
  }
  stage.session.scope.add(() => textures.forEach(texture => texture.dispose()))
  return {
    unarm() {
      anim.hold(null)
    },
  }
}

/**
 * The soldier of `module`, as the SS machine gunners and the flamethrower share one body, in `dress`, or in that
 * `dressOf` the `choices` made in the lists of his looks, or in the pictures of `maps` over his own clothes, or,
 * without them, in his own clothes.
 */
async function createHeavyInfantry(stage, { maps, dress: own, dressOf } = {}, module, choices = {}) {
  await requestModels(soldierModels(stage, module.models, module.description), { parallelAnimations: true })
  const dress = dressOf?.(choices) ?? own
  const { body, model } = makeCharacter(soldierOf(stage, dress ? { ...module.description, dress } : module.description))
  if (maps) {
    const textures = new Map()
    pixelOutfitLook(maps).value.dress(model.mesh, textures)
    const materials = new Set()
    model.mesh.traverse(part => {
      if (!part.isSkinnedMesh) return
      for (const material of [].concat(part.material))
        if (Object.hasOwn(maps, material.name)) materials.add(material)
    })
    stage.session.scope.add(() => {
      textures.forEach(texture => texture.dispose())
      materials.forEach(material => material.dispose())
    })
  }
  stage.add(body, model)
  return body
}
/** The values of the first choices of the lists of a story's looks, as the catalogue shows it before any is chosen. */
const firstChoices = lookOptions => Object.fromEntries(lookOptions.map(({ id, choices }) => [id, choices[0].value]))

/** `module`, a character's, holding `gun` of a package as it holds it, or as it is with none, and what to load for it. */
function armedModule(module, gun) {
  if (!gun?.model) return module
  const held = heldBy(module.description, gun.model)
  const description = armedWith(module.description, held)
  return { ...module, description,
    models: [...module.models.filter(model => model !== module.description.model), description.model, held] }
}

/**
 * The units a German rifleman's badges can be of, as a level has him (owner, 2026-12-03): the mountain troops, as in the
 * games, or the standard badges of the army, of no unit.
 */
const heerUnits = { id: 'unit', name: 'Oznake', choices: [
  { id: 'brdske-jedinice', name: 'Brdske jedinice', value: mountainTroops },
  { id: 'kopnena-vojska', name: 'Kopnena vojska', uniform: { branch: undefined, candidates: undefined } },
] }

/** The German rifleman's faces: his stern one, as in the games, or the same with short dark hair (owner, 2026-12-03). */
const riflemanFaces = faceOption([
  { id: 'sa-kosom', name: 'Sa kosom', value: germanSoldierModule.riflemanFaces.hair },
  { id: 'novo', name: 'Novo', value: germanSoldierModule.riflemanFaces.stern },
])

const riflemanOptions = [heerUnits, riflemanFaces]

/** The mountain rifleman in a smock of the army's splinter pattern over his feldgrau trousers (owner, 2026-12-03). */
const germanMountainSplinter = { ...germanMountain, name: 'Maskirna bluza kopnene vojske (Splittertarn) uz brdsku uniformu',
  note: 'Bluza u šari Splittertarn preko feldgrau pantalona, brdska kapa; bluza je bez oznaka.',
  reference: { title: 'Maskirne uniforme i navlake', href: '/pages/enciklopedija.html#maskirne-uniforme-i-navlake' } }
/** The rifleman in the army's tropical drill, as the 92nd Grenadier Regiment in Yugoslavia (owner, 2026-12-03). */
const germanTropical = { ...germanField, name: 'Tropska uniforma kopnene vojske', branch: 'Motorizovana pešadija',
  candidates: '92. grenadirski puk (motorizovan)',
  note: 'Svetla maslinasto-kaki pamučna uniforma i kapa; orao i trake na kragni svetlo plavosivi na rđastosmeđoj podlozi.',
  reference: { title: 'Uniforme pojedinih jedinica', href: '/pages/enciklopedija.html#uniforme-pojedinih-jedinica' } }

const germanRifleman = {
  ...character('nemacki-vojnik-3d', 'Pešadijski strelac', gameTitles('drvar', 'kraljevo', 'rajlovac', 'crveni-krst'), germanSoldierModule),
  looks: [
    // his own dress, as in the games: his cloth in feldgrau, drawn as pixel art, with the mountain cap (owner, 2026-12-02)
    { id: 'feldgrau', name: 'Feldgrau', uniform: germanMountain, value: germanSoldierModule.dressRiflemanOf },
    // his tunic as a smock in the army's splinter pattern (owner, 2026-12-03)
    { id: 'maskirna', name: 'Maskirna', uniform: germanMountainSplinter, value: germanSoldierModule.dressRiflemanSplinterOf },
    // the army's light tropical drill, as the 92nd Grenadier Regiment in Yugoslavia (owner, 2026-12-03)
    { id: 'tropska', name: 'Tropska', uniform: germanTropical, value: germanSoldierModule.dressRiflemanTropicalOf },
  ],
  lookOptions: riflemanOptions,
  weapons: offered(germanGuns, germanSoldierModule.description),
  // he throws a stick grenade, so it is tried here before a game hands him one (owner, 2026-11-29)
  async create(stage, way, dressOf = germanSoldierModule.dressRiflemanOf, weapon, choices = firstChoices(riflemanOptions)) {
    const { grenadier, models: own, meshModel } = germanSoldierModule
    const { description, models } = armedModule({ models: [grenadier.model, ...own.filter(model => model !== meshModel)],
      description: { ...grenadier, dress: dressOf(choices) } }, weapon)
    const soldier = soldierOf(stage, description)
    await requestModels([...soldierModels(stage, models, description), grenadeModels.stick], { parallelAnimations: true })
    const { body, model } = makeCharacter(soldier)
    if (!stage.bareHands) addGrenades(stage, body, model, 'stick')
    stage.add(body, model)
    return body
  },
}
/**
 * The units an SS soldier's badges can be of, as a level has him (owner, 2026-12-03): Prinz Eugen, as in the games, or
 * the standard badges of the Waffen-SS, of no unit.
 */
const ssUnits = { id: 'unit', name: 'Oznake', choices: [
  { id: 'prinz-eugen', name: 'Prinz Eugen', value: prinzEugen },
  { id: 'standardne-ss', name: 'Standardne SS', uniform: { unit: undefined } },
] }

/** The gunner's existing two faces and the younger third face; the game's default remains unchanged. */
const gunnerFaceOption = faceOption([
  { id: 'novo', name: 'Novo' },
  { id: 'prvobitno', name: 'Prvobitno', value: gunnerFaces.first },
  { id: 'mladji', name: 'Mlađi', value: gunnerFaces.young },
])

const gunnerOptions = [ssUnits, gunnerFaceOption]

const ssRiflemanFaceOption = faceOption([
  { id: 'prvobitno', name: 'Prvobitno' },
  { id: 'obrijan', name: 'Obrijan', value: ssRiflemanFaces.cleanShaven },
  { id: 'stariji', name: 'Stariji', value: ssRiflemanFaces.mature },
  { id: 'mladji', name: 'Mlađi', value: ssRiflemanFaces.young },
])

const ssOfficerMoustacheMaps = { 'mat_16-2d135560.jpg': 'nazi-officer/faces/dark-hair-moustache.webp' }
const ssOfficerFaceOption = faceOption([
  { id: 'prema-uniformi', name: 'Prema uniformi' },
  { id: 'prvobitno', name: 'Prvobitno', value: {} },
  { id: 'brkovi', name: 'Brkovi', value: ssOfficerMoustacheMaps },
])
const ssOfficerUnits = { ...ssUnits, choices: [
  { id: 'prema-uniformi', name: 'Prema uniformi' },
  ssUnits.choices[0],
  { ...ssUnits.choices[1], value: { insignia: {} } },
] }
const ssOfficerOptions = [ssOfficerUnits, ssOfficerFaceOption]
const ssOfficerLeatherDressOf = soldierDress({ 'mat_5-27d6db40.jpg': 'nazi/armband.webp' }, {
  takenOff: ['mat_15-color_0.467440-0.467440-0.467440.jpg'],
})

const tito1944Face = { 'mat_16-2d135560.jpg': 'marsal-tito/textures/head-v2.webp' }
const tito1943Face = { 'mat_16-2d135560.jpg': 'marsal-tito/textures/head-1943.webp' }
const marshal1944 = { insignia: {
  rightCollar: 'marsal-tito/textures/collar.webp',
  leftCollar: 'marsal-tito/textures/collar-left.webp',
  sleeve: 'marsal-tito/textures/no-badge.webp',
  leftShoulder: 'marsal-tito/textures/shoulder.webp',
  rightShoulder: 'marsal-tito/textures/shoulder.webp',
  capBand: 'marsal-tito/textures/cap-laurel.webp',
  capBandSide: 'marsal-tito/textures/cap-red-band.webp',
  capBadge: 'marsal-tito/textures/cap-badge.webp',
  leftCuff: 'marsal-tito/textures/cuff.webp',
  rightCuff: 'marsal-tito/textures/cuff.webp',
} }
const tito1944Maps = {
  'mat_0-2cefef40.jpg': 'marsal-tito/textures/cap-base.webp',
  'mat_7-2cefef40.jpg': 'marsal-tito/textures/cap-base.webp',
  'mat_13-2cefef40.jpg': 'marsal-tito/textures/cap-base.webp',
  'mat_1-2d1357e0.jpg': 'marsal-tito/textures/coat-base.webp',
  'mat_3-2d1357e0.jpg': 'marsal-tito/textures/coat-base.webp',
  'mat_4-2d1357e0.jpg': 'marsal-tito/textures/coat-base.webp',
  'mat_14-2d1357e0.jpg': 'marsal-tito/textures/coat-base.webp',
  'mat_12-2d1357e0.jpg': 'marsal-tito/textures/coat-base.webp',
  'mat_11-color_0.467440-0.467440-0.467440.jpg': 'marsal-tito/textures/cloth.webp',
}
const marshalCoat = ['mat_12-2d1357e0.jpg']
const marshalCap = ['mat_0-2cefef40.jpg']
const marshalInsignia = [
  { place: 'rightCollar', on: marshalCoat,
    at: [-.046, .81, -.17], facing: [-.595, .731, -.334], up: [0, 1, 0], width: .075, height: .055, depth: .03 },
  { place: 'leftCollar', on: marshalCoat,
    at: [-.048, .816, .164], facing: [-.644, .734, .215], up: [0, 1, 0], width: .075, height: .055, depth: .03 },
  { place: 'leftShoulder', on: marshalCoat,
    at: [.048, .83, .265], facing: [0, 1, 0], up: [0, 0, 1], width: .06, height: .14, depth: .04 },
  { place: 'rightShoulder', on: marshalCoat,
    at: [.048, .83, -.265], facing: [0, 1, 0], up: [0, 0, -1], width: .06, height: .14, depth: .04 },
  { place: 'capBand', on: marshalCap,
    at: [-.11, 1.098, 0], facing: [-1, .1, 0], up: [0, 1, 0], width: .23, height: .075, depth: .055 },
  { place: 'capBandSide', on: marshalCap,
    at: [0, 1.095, .105], facing: [0, 0, 1], up: [0, 1, 0], width: .24, height: .06, depth: .035 },
  { place: 'capBandSide', on: marshalCap,
    at: [0, 1.095, -.105], facing: [0, 0, -1], up: [0, 1, 0], width: .24, height: .06, depth: .035 },
  { place: 'capBandSide', on: marshalCap,
    at: [.13, 1.095, 0], facing: [1, 0, 0], up: [0, 1, 0], width: .21, height: .06, depth: .035 },
  { place: 'capBadge', on: marshalCap,
    at: [-.14, 1.162, 0], facing: [-1, 0, 0], up: [0, 1, 0], width: .085, height: .065, depth: .035 },
  { place: 'leftCuff', on: marshalCoat,
    at: [-.13, .14, .51], facing: [-1, 0, 0], up: [0, .6, -1], width: .095, height: .1, depth: .055 },
  { place: 'rightCuff', on: marshalCoat,
    at: [-.13, .14, -.51], facing: [-1, 0, 0], up: [0, .6, 1], width: .095, height: .1, depth: .055 },
]
const marshalLowpolyDressOf = soldierDress({
  ...tito1944Maps,
  'mat_2-33911f20.jpg': 'nazi-officer/33911f20.webp',
  'mat_9-2cf00a20.jpg': 'nazi-officer/2cf00a20.webp',
  'mat_17-27d6dde0.jpg': 'nazi-officer/27d6dde0.webp',
}, { insignia: marshalInsignia })
const commander1942 = { insignia: {} }
const commanderMaps = {
  ...tito1944Maps,
  ...Object.fromEntries(Object.keys(tito1944Maps).filter(name => name.includes('2d1357e0')).map(name =>
    [name, 'marsal-tito/commander-1942/coat.webp'])),
  'mat_11-color_0.467440-0.467440-0.467440.jpg': 'marsal-tito/commander-1942/cloth.webp',
  'mat_2-33911f20.jpg': 'nazi-officer/33911f20.webp',
  'mat_9-2cf00a20.jpg': 'nazi-officer/2cf00a20.webp',
  'mat_17-27d6dde0.jpg': 'nazi-officer/27d6dde0.webp',
}
const commanderClothesOf = soldierDress(commanderMaps, {
  insignia: marshalInsignia.filter(({ on }) => on === marshalCoat), takenOff: marshalCap,
})
const commanderCapSeat = { look: 'osnovna', fit: .95, sink: .08, shift: { size: 1, up: -.075 } }
const commanderDressOf = ({ unit = commander1942, face = tito1943Face } = {}) => {
  const clothes = commanderClothesOf({ unit, face })
  return mesh => {
    clothes(mesh)
    wearPartisanCap(mesh, commanderCapSeat)
  }
}
const commanderUniform = { name: 'Komandantska bluza i partizanska kapa · 1942', army: 'Partizani', branch: 'Vrhovni štab',
  period: '1942', note: 'Prema Jajcu i Foči 1942; sivomaslinasto-smeđa boja je rekonstrukcija prema crno-belim uzorima. Kroj prilagođen postojećem modelu; bez kasnijih maršalskih oznaka.',
  reference: { title: 'Jajce i Foča 1942', href: '../docs/references/ww2-yu/tito/README.md#komandant-1942' } }
const marshalLowpolyClips = { ...bareHandsClips, hit: 'Hit Reaction' }
const marshalLowpolyModel = { ...naziOfficerModule.description.model,
  file: 'marsal-tito/model.fbx', size: 1.8, animDict: marshalLowpolyClips }
const marshalLowpolyUniform = { name: 'Maršalska bluza · 1944', army: 'Partizani', branch: 'NOVJ', period: '1944',
  note: 'Stilizovan nizakopoligonalni model prema portretima i muzejskoj uniformi; nasleđeni detalji kroja su prilagođeni.',
  reference: { title: 'Portreti i uniforma', href: '../docs/references/ww2-yu/tito/README.md' } }
const marshalLowpolyModule = {
  models: [marshalLowpolyModel, ...partisanCapModels],
  description: { ...naziOfficerModule.description, model: marshalLowpolyModel, animDict: marshalLowpolyClips,
    uniform: marshalLowpolyUniform, firearm: undefined, rightHandWeapon: undefined, twoHandedWeapon: undefined,
    attackSound: undefined, unarmed: undefined,
    dress: marshalLowpolyDressOf({ unit: marshal1944, face: tito1943Face }) },
}

const pekoFace = { 'mat_16-2d135560.jpg': 'peko-dapcevic/head.webp' }
const peko1944 = { insignia: {
  rightCollar: 'peko-dapcevic/collar.webp', leftCollar: 'peko-dapcevic/collar.webp',
} }
const pekoMaps = {
  'mat_1-2d1357e0.jpg': 'peko-dapcevic/coat.webp',
  'mat_3-2d1357e0.jpg': 'peko-dapcevic/coat.webp',
  'mat_4-2d1357e0.jpg': 'peko-dapcevic/coat.webp',
  'mat_12-2d1357e0.jpg': 'peko-dapcevic/coat.webp',
  'mat_14-2d1357e0.jpg': 'peko-dapcevic/coat.webp',
  'mat_11-color_0.467440-0.467440-0.467440.jpg': 'peko-dapcevic/cloth.webp',
  'mat_2-33911f20.jpg': 'nazi-officer/33911f20.webp',
  'mat_9-2cf00a20.jpg': 'nazi-officer/2cf00a20.webp',
  'mat_17-27d6dde0.jpg': 'nazi-officer/27d6dde0.webp',
}
const pekoInsignia = [
  { place: 'rightCollar', on: marshalCoat,
    at: [-.046, .81, -.17], facing: [-.595, .731, -.334], up: [0, 1, 0], width: .027, height: .055, depth: .03 },
  { place: 'leftCollar', on: marshalCoat,
    at: [-.048, .816, .164], facing: [-.644, .734, .215], up: [0, 1, 0], width: .027, height: .055, depth: .03 },
]
/** The dress of `dressOf` the choices, and `worn`, an accessory, over it. */
const wearingToo = (dressOf, worn) => choices => {
  const dress = dressOf(choices)
  return (mesh, ...rest) => {
    dress(mesh, ...rest)
    wearAccessory(mesh, worn)
  }
}
/**
 * Peko's cap, the common partisan cap in his own look, as the look of his clothes names it (`userData.capLook`), set on
 * his head as the commander's cap is on Tito's, the same figure, his modelled cap taken off (owner, 2026-12-06).
 */
const pekoCap = accessory('kapa', 'Kapa', partisanCapModels, mesh =>
  wearPartisanCap(mesh, { ...commanderCapSeat, look: mesh.userData.capLook ?? 'peko', shift: { size: .97, up: -.095, forward: .012 } }))
/** The dress of `dressOf` the choices, without his modelled cap, and his cap in `capLook` over it. */
const pekoCapped = (dressOf, capLook) => wearingToo(choices => {
  const dress = dressOf(choices)
  return (mesh, ...rest) => {
    mesh.userData.capLook = capLook
    dress(mesh, ...rest)
  }
}, pekoCap)
const pekoDressOf = pekoCapped(soldierDress(pekoMaps, { insignia: pekoInsignia, takenOff: marshalCap }), 'peko')
const pekoPixelFace = { 'mat_16-2d135560.jpg': 'peko-dapcevic/pixel-art/head.webp' }
const pekoPixel1944 = { insignia: {
  rightCollar: 'peko-dapcevic/pixel-art/collar.webp', leftCollar: 'peko-dapcevic/pixel-art/collar.webp',
} }
const pekoPixelDressOf = pekoCapped(soldierDress(Object.fromEntries(Object.entries(pekoMaps).map(([material, file]) =>
  [material, `peko-dapcevic/pixel-art/${file.split('/').at(-1)}`])), { insignia: pekoInsignia, takenOff: marshalCap }),
'peko-pixel-art')
const pekoUniform = { name: 'Komandantska bluza i partizanska kapa · 1944', army: 'Partizani', branch: 'NOVJ',
  period: '1944',
  note: 'Prema ratnim portretima Peka; kroj prilagođen postojećoj osnovi, sivomaslinasta boja je rekonstrukcija prema crno-belim snimcima.',
  reference: { title: 'Peko · uzori 1944', href: '../docs/references/ww2-yu/peko-dapcevic/README.md' } }
const pekoModel = { ...marshalLowpolyModel, file: 'peko-dapcevic/model.fbx' }
const pekoModule = { models: [pekoModel, ...partisanCapModels], description: {
  ...marshalLowpolyModule.description, model: pekoModel, uniform: pekoUniform,
  dress: pekoDressOf({ unit: peko1944, face: pekoFace }),
} }

/**
 * The SS gunner's pack, on his back or on Sava's or Milka's (owner, 2026-12-02), moved and sized on it, to try where it
 * lies.
 */
const packTuning = {
  id: 'ranac', name: 'Ranac', accessory: 'ranac',
  controls: [
    { key: 'size', name: 'Veličina', value: 1, min: .7, max: 1.3, step: .01 },
    { key: 'up', name: 'Visina', value: 0, min: -.1, max: .1, step: .002 },
    { key: 'forward', name: 'Nazad–napred', value: 0, min: -.05, max: .05, step: .002 },
  ],
  apply(stage, values) {
    const pack = stage.scene.getObjectByName(wornPackName)
    if (pack) tuneWornPack(pack, values)
  },
}

const ssGunnerPack = accessory('ranac', 'Ranac', [], wearOwnPack)

/**
 * The SS soldier: his variations are his clothes, each of any unit and face, his weapons a machine gun of either year
 * or a flamethrower.
 */
const germanHeavyInfantry = {
  ...character('nemacki-ss-mitraljezac-3d', 'SS mitraljezac', gameTitles('rajlovac', 'crveni-krst', 'kraljevo'),
    germanMachineGunnerModule),
  looks: [
    // his own dress, as in the games: feldgrau with the badges of Prinz Eugen, his black uniform gone (owner, 2026-12-03)
    { id: 'feldgrau', name: 'Feldgrau', value: { dressOf: dressSSGunnerOf }, uniform: waffenSSField },
    { id: 'maskirna', name: 'Maskirna', value: { dressOf: dressSSGunnerCamouflageOf }, uniform: waffenSSCamouflage },
    { id: 'zimska', name: 'Zimska', value: { dressOf: dressSSGunnerSnowOf }, uniform: waffenSSSnow },
  ],
  lookOptions: gunnerOptions,
  // the MG 34 as the gunner of the levels of 1941 holds it
  weapons: [...offered(germanGuns, germanMachineGunnerModule.description).map(gun => gun.id === 'mg34'
    ? { ...gun, block: germanMachineGunnerMG34Module } : gun),
  { id: 'bacac-plamena', name: 'Bacač plamena', value: germanFlameThrowerModule, block: germanFlameThrowerModule,
    firearm: 'flammenwerfer35' }],
  // his own pack, put on and off and moved as the partisans' spoil is (owner, 2026-12-06)
  accessories: [ssGunnerPack],
  tuning: [gunTuning, packTuning],
  create: (stage, way, look, weapon, choices = firstChoices(gunnerOptions)) =>
    createHeavyInfantry(stage, look && { ...look, dressOf: wearingToo(look.dressOf, ssGunnerPack) },
      weapon === germanFlameThrowerModule ? weapon : armedModule(germanMachineGunnerModule, weapon), choices),
}

/** `story` of a partisan of `infantryStory`, holding any gun of the partisan package in any of his clothes. */
const withPartisanGuns = story => ({ ...story, weapons: offered(partisanGuns, story.block.description) })

/**
 * `story` of a partisan, who can wear any accessory of the partisan package, each only as one puts it on him but his
 * own, those he wears his own way in their place, and tune where it sits; but those of `without`, which his model wears
 * of its own already.
 */
function withPartisanAccessories(story, without = []) {
  const accessories = withOwnAccessories(story.accessories).filter(({ id }) => !without.includes(id))
  const tuning = [...story.tuning ?? []]
  for (const part of [packTuning, ...grenadeTunings(spoonGrenadePlaces)])
    if (accessories.some(({ id }) => id === part.accessory) && !tuning.some(({ id }) => id === part.id)) tuning.push(part)
  return { ...story, accessories, tuning }
}

/**
 * Koča's cap on a partisan's head, in either of his looks, from the one worn, `look`, or a figure's own cap, without
 * one, moved and sized by hand to try how it sits (owner, 2026-12-02).
 */
const capTuning = look => ({
  id: 'kapa', name: 'Kapa', accessory: 'kapa',
  controls: [
    ...look ? [{ key: 'look', value: look, options: [{ value: 'osnovna', name: 'Osnovna' },
      { value: 'sutjeska', name: 'Sutjeska' }, ...look === 'pop-vlado' ? [{ value: 'pop-vlado', name: 'Pop Vlado' }] : []] }] : [],
    { key: 'size', name: 'Veličina', value: 1, min: .7, max: 1.3, step: .01 },
    { key: 'up', name: 'Visina', value: 0, min: -.05, max: .05, step: .002 },
    { key: 'forward', name: 'Nazad–napred', value: 0, min: -.05, max: .05, step: .002 },
    { key: 'aside', name: 'Bočno', value: 0, min: -.05, max: .05, step: .002 },
    // in degrees, its front up
    { key: 'tilt', name: 'Nagib (°)', value: 0, min: -30, max: 30, step: 1 },
  ],
  apply(stage, values) {
    const cap = stage.scene.getObjectByName(wornCapName)
    if (cap) tuneWornCap(cap, { ...values, tilt: values.tilt * Math.PI / 180 })
  },
})

/**
 * A partisan, `block` of `partisanFigure`, in any of the clothes of its looks, as `reference` shows them, holding any gun
 * of the partisan package.
 */
function figureStory(id, name, block, reference) {
  const looks = Object.entries(block.looks).map(([lookId, { name: clothes, outfit }]) =>
    ({ id: lookId, name: clothes.split(/,| i /)[0], uniform: { ...partisanMixed, name: clothes, ...reference && { reference } },
      value: { outfit } }))
  const weapons = offered(partisanGuns, block.description)
  return {
    ...character(id, name, library, block), uniform: looks[0].uniform, looks,
    tuning: [capTuning(block.capSeat?.look ?? 'sutjeska'), gunTuning, ...grenadeTunings(block.grenades)],
    accessories: block.accessories,
    weapons,
    async create(stage, way, clothes = looks[0].value, gun = weapons[0].value) {
      // the chosen gun as the figure holds it, standing, moving and firing as it is carried, and throwing the grenades on
      // the belt
      const weapon = heldBy(block.description, gun.model)
      const description = armedWith(block.description, weapon)
      const grenade = !stage.bareHands && block.grenades?.[0][0]
      const models = [...block.models.filter(each => each !== block.description.model), description.model, weapon]
      await requestModels([...soldierModels(stage, models, description), ...grenade ? [grenadeModels[grenade]] : []],
        { parallelAnimations: true })
      const { body, model } = makeCharacter(soldierOf(stage, description))
      if (grenade) addGrenades(stage, body, model, grenade)
      stage.add(body, model)
      enableInfantryLooks(stage, model)
      stage.setLook(clothes)
      return body
    },
  }
}

/** A woman of the Partisans, `block` of `PartisanWomen`, after the photographs of partisan women. */
const womanStory = (id, name, block) => ({ ...figureStory(id, name, block,
  { title: 'Partizanke 1942–1944 — fotografije', href: '../docs/references/ww2-yu/partizanke/README.md' }), secondBand: true })

const women = [
  womanStory('partizanka-milka-3d', 'Milka', partisanWomen.milka),
  womanStory('partizanka-danica-3d', 'Danica', partisanWomen.danica),
  womanStory('partizanka-jela-3d', 'Jela', partisanWomen.jela),
  womanStory('partizanka-zora-3d', 'Zora', partisanWomen.zora),
  womanStory('partizanka-mira-3d', 'Mira', partisanWomen.mira),
]

const vlado = figureStory('pop-vlado-3d', 'Pop Vlado', popVladoRecoloured)
// first his pixel art, as the games show him
vlado.looks.unshift({ ...pixelOutfitLook(vladoPixelArt, { useMapColors: true }), uniform: { ...vlado.uniform,
  reference: { title: 'Vlado Zečević, Bosna, 1942', href: '../assets/models/character/soldier/winston/README.md' },
} })
vlado.uniform = vlado.looks[0].uniform

const resistanceFighter = infantryStory('borac-pokreta-otpora-3d', 'Radnik', 'Liberated City', resistanceFighterModule)

/** What a worker of the resistance holds besides a partisan gun, whatever he wears. */
const bareHands = { id: 'goloruk', name: 'Bez oružja', value: 'unarmed' }
/**
 * The clips a soldier with bare hands can stand at rest in, his own `own` first, offered only while he has bare hands
 * (owner).
 */
const idleOption = own => ({ id: 'idle', name: 'Mirovanje', weapon: bareHands.value,
  choices: [...new Set([own, 'Standing Idle', 'Neutral Idle', 'Breathing Idle'])]
    .map(clip => ({ id: clip.toLowerCase().replace(' ', '-'), name: clip.replace(' Idle', ''), value: clip })) })
const pipe = { id: 'cev', name: 'Cev', value: 'pipe', block: workerPipeModule }

/**
 * The worker's faces, on any of his clothes (owner, 2026-12-03): his own, Brka's with his moustache, each drawn in his
 * pixel art too, or one of the camp's prisoners, who with the pipe moves as the man of his level. A face changes only
 * the face: every one is of the worker's build, the prisoners' own heights staying with their level (owner, 2026-12-03).
 */
const workerFaces = faceOption([
  { id: 'osnovno', name: 'Osnovno', value: { pixel: 'resistance-fighter/crni-pixel-art/face.webp' } },
  { id: 'brka', name: 'Brka', value: { file: workerFace.moustache, pixel: 'resistance-fighter/brka-pixel-art/face.webp' } },
  ...prisonerModule.prisonerLooks.map(({ name, outfit }, prisoner) => {
    const file = outfit[workerFace.slot]
    return { id: name.toLowerCase(), name, value: { file, pixel: file, prisoner }, block: prisonerModule }
  }),
])

/** The looks of the worker's cap, chosen apart from his clothes, as his face is (owner, 2026-12-06). */
const workerCapOption = { id: 'cap', name: 'Kapa',
  choices: Object.entries(workerCaps).map(([id, { name }]) => ({ id, name, value: id })) }
/**
 * The worker's cap, a part of his model, as an accessory: taken off, it is put back where it was.
 */
const workerCapAccessory = accessory('kapa', 'Kapa', [], mesh => {
  if (!mesh.userData.cap) {
    let cap
    mesh.traverse(part => {
      if (part.isMesh && part.material.name === workerCapSlot) cap = part
    })
    mesh.userData.cap = { cap, parent: cap.parent }
  }
  const { cap, parent } = mesh.userData.cap
  parent.add(cap)
  return cap
})
/** The worker's `clothes` in his cap of `workerCaps`, which he wears as an accessory. */
const withCap = (clothes, cap) => ({ ...clothes, dress(mesh, textures) {
  clothes.dress?.(mesh, textures)
  dressWorkerCap(mesh, cap, textures)
  wearAccessory(mesh, workerCapAccessory)
} })

/** The worker's `clothes` with his `face` of `workerFaces`. */
function withFace(clothes, face) {
  if (clothes.pixelMaps) return pixelOutfitLook({ ...clothes.pixelMaps, [workerFace.slot]: face.pixel }).value
  return face.file ? { ...clothes, outfit: { ...clothes.outfit, [workerFace.slot]: face.file } } : clothes
}

/** Dresses `mesh` in `clothes`, as a look of the worker is, its pictures disposed with the stage. */
function dressWorker(stage, mesh, clothes) {
  const textures = new Map()
  stage.session.scope.add(() => textures.forEach(texture => texture.dispose()))
  clothes.dress?.(mesh, textures)
  dressFighter(mesh, clothes.outfit, textures, clothes.hatColor)
}

const workerGuns = offered(partisanGuns, resistanceFighterModule.description)

/**
 * A worker of the resistance in `clothes`, with his `face`, holding `weapon`: bare hands, the pipe or a partisan gun.
 * One with a prisoner's face and the pipe moves as that man in his level.
 */
async function createWorker(stage, way, clothes = {}, weapon = workerGuns[0].value,
  { face, idle, cap } = firstChoices([workerFaces, workerCapOption])) {
  const dressed = withCap(withFace(clothes, face), cap)
  if (face.prisoner !== undefined && weapon === 'pipe') return createPrisoner(stage, face.prisoner, dressed)
  if (weapon === 'unarmed' || weapon === 'pipe') {
    const { body, view } = await makeWorker(stage, weapon, idle)
    dressWorker(stage, view.mesh, dressed)
    return body
  }
  const body = await resistanceFighter.create(stage, way, { ...dressed, weapon })
  // bare hands, the pipe and a gun have their own clips, and a face is no look, so he is made anew
  delete stage.setLook
  return body
}

/**
 * The worker of the resistance: his variations are his clothes, which the camp's prisoners wear too, and his face and
 * weapons go with every one of them (owner, 2026-12-03).
 */
const workerFighter = {
  ...worker, name: resistanceFighter.name, game: resistanceFighter.game,
  catalogGroup: resistanceFighter.catalogGroup,
  // pixel art first, as his default look, and his own camouflage left out (owner)
  looks: resistanceFighter.looks.slice(1).map(look => ({ ...look, block: resistanceFighter.block })),
  lookOptions: [workerFaces, workerCapOption, idleOption(workerModule.description.animDict.idle)],
  accessories: [workerCapAccessory],
  weapons: [...workerGuns, pipe, bareHands],
  create: createWorker,
}

/** The crouched poses the buttons put a prisoner in. */
const crouchedPoses = { crouch: 'crouchIdle', rest: 'crouchRest', peek: 'crouchPeek' }

/**
 * One of the camp's prisoners, `prisonerModule.prisonerLooks[index]`, in `clothes` and of the worker's build, on the
 * stage as in his level: he crouches down and gets up through his recorded movement, rests or peers round a corner in a
 * crouch, swings his pipe only once he stands, and wounded stands bent over his wound.
 */
async function createPrisoner(stage, index, clothes) {
  const build = { height: prisonerModule.description.model.size, breadth: 1 }
  await requestModels(prisonerModule.models, { parallelAnimations: true })
  const body = new Character({ crouch: true, size: { height: build.height, length: .4, width: .4 } })
  const model = new prisonerModule.default(body, { index, build, dress: mesh => dressWorker(stage, mesh, clothes) })
  const posture = new Posture(body, { durations: model.postureDurations,
    shift: (clip, time) => model.shownPostureShift(clip, time) })
  const attack = body.act.bind(body)
  let swing = false
  Object.defineProperty(body, 'acts', { value: [...Object.keys(crouchedPoses), 'wounded',
    ...body.acts.filter(act => act !== 'crouch')] })
  body.act = act => {
    if (act === 'attack') {
      body.crouched = false
      swing = true
      return
    }
    if (act === 'wounded') {
      body.crouched = false
      if (model.wounded) body.health.reset()
      else body.health.damage(body.health.current - body.health.maximum / 3)
      return
    }
    body.crouched = act !== 'crouch' || !body.crouched
    body.waitPose = crouchedPoses[act]
  }
  stage.controllers.push({ update: dt => {
    posture.update(dt)
    if (!swing || body.posture || posture.crouched) return
    swing = false
    attack('attack')
  } })
  stage.add(body, model)
  return body
}

const chetnikPixelMaps = {
  skin: 'cetnik/cetnik-strelac-pixel-art/face.webp',
  brown: 'cetnik/cetnik-strelac-pixel-art/hair-beard.webp',
  'brown.uniform': 'cetnik/cetnik-strelac-pixel-art/blouse.webp',
  'khaki.trousers': 'cetnik/cetnik-strelac-pixel-art/trousers.webp',
  lips: 'cetnik/cetnik-strelac-pixel-art/lips.webp',
}
const chetnikPixelLook = pixelOutfitLook(chetnikPixelMaps, { useMapColors: true })
/** The Chetnik rifleman's faces, on either of his clothes, as the levels give them. */
const chetnikFaces = faceOption([
  { id: 'prvobitno', name: 'Prvobitno' },
  { id: 'mladji', name: 'Mlađi', value: chetnikModule.chetnikFaces.young },
  { id: 'mrsaviji', name: 'Mršaviji', value: chetnikModule.chetnikFaces.lean },
])
/** The Chetnik gunner's faces, on either of his looks, as the levels give them. */
const subaraFaceOption = faceOption([
  { id: 'prvobitno', name: 'Prvobitno' },
  { id: 'ostrije', name: 'Oštrije lice', value: subaraModule.subaraFaces.angular },
  { id: 'punije', name: 'Punije lice', value: subaraModule.subaraFaces.full },
])
const chetnikRifleman = {
  ...infantryStory('cetnik-strelac-3d', 'Strelac (šubara)', gameTitles('kraljevo'), chetnikModule),
  game: gameTitles('kraljevo'),
  uniform: { ...chetnikMixed, name: 'Braon vojnička bluza, kaki pantalone i šubara' },
  looks: [{ id: 'original', name: 'Osnovna' }, chetnikPixelLook],
  lookOptions: [chetnikFaces],
}

const jaegerGefreiter = { ...germanField, name: 'Lovačka uniforma · Gefreiter', branch: 'Lovačka pešadija',
  candidates: '118. lovačka divizija (izabrana rekonstrukcija)',
  note: 'Leva nadlaktica: ševron Gefreitera. Desna: ovalna oznaka tri hrastova lista, zajednička lovačkim jedinicama. Izabrani prikaz 118. divizije je rekonstrukcija; oznaka sama ne određuje diviziju.' }
/** The Jäger in a smock of the army's splinter pattern over his feldgrau trousers (owner, 2026-12-03). */
/**
 * The units the Jäger's badges can be of, as a level has him (owner, 2026-12-03): the light infantry, as his uniform has
 * him, the mountain troops, or the standard badges of the army, of no unit; on the sleeve of his feldgrau tunic.
 */
const jaegerUnits = { id: 'unit', name: 'Oznake', choices: [
  { id: 'lovacke-jedinice', name: 'Lovačke jedinice', value: jaegerTroops },
  { id: 'brdske-jedinice', name: 'Brdske jedinice', value: mountainTroops,
    uniform: { branch: germanMountain.branch, candidates: germanMountain.candidates } },
  { id: 'kopnena-vojska', name: 'Kopnena vojska', uniform: { branch: undefined, candidates: undefined } },
] }
const jaegerSplinter = { ...jaegerGefreiter, name: 'Maskirna bluza kopnene vojske (Splittertarn) uz feldgrau pantalone',
  note: 'Bluza u šari Splittertarn preko feldgrau pantalona; ševron i lovačka oznaka su na bluzi ispod nje.',
  reference: { title: 'Maskirne uniforme i navlake', href: '/pages/enciklopedija.html#maskirne-uniforme-i-navlake' } }
/** The faces of the Italian soldier, his ten painted portraits. */
const italianFaceOption = faceOption(italianFaces.map((face, index) =>
  ({ id: `lik-${index + 1}`, name: `Lice ${index + 1}`, value: face })))

/** His branch, by the patches on his collar: the Murge regiments' infantry or its machine gun battalion. */
const italianBranchOption = { id: 'branch', name: 'Oznake', choices: [
  { id: 'pesadija', name: 'Pešadija', value: italianBranches.infantry },
  { id: 'mitraljeski-bataljon', name: 'Mitraljeski bataljon', value: italianBranches.machineGuns,
    uniform: { branch: murgeMachineGunner.branch, unit: murgeMachineGunner.unit } },
] }

// the badges first, then the face, as every soldier has them
const italianOptions = [italianBranchOption, italianFaceOption]

/**
 * The Italian soldier of the Murge division, of a face, kit, branch and gun each chosen on its own, as in the
 * catalogue the SS gunner (owner, 2026-12-03); the soldiers of Jablanica and the mortar crew are named choices of them.
 */
const italianSoldierStory = {
  ...character('italijanski-vojnik-3d', 'Vojnik', [library, gameTitles('jablanica')].join(', '), soldierModule),
  uniform: murgeInfantry,
  lookOptions: italianOptions,
  accessories: Object.values(italianKits),
  weapons: [
    { id: 'kar98k', name: 'Kar98k', value: italianWeapons.rifle, firearm: 'carcanoM91' },
    { id: 'mab-38', name: 'MAB 38', value: italianWeapons.mp40, firearm: 'mab38' },
    { id: 'breda-30', name: 'Breda 30', value: italianWeapons.mg, firearm: 'breda30' },
  ],
  create: (stage, way, look, weapon = italianWeapons.rifle, choices = firstChoices(italianOptions)) =>
    createInfantry(stage, soldierModule, italianSoldier({ ...choices, weapon }), { surrenders: true }),
}

const jaegerSnow = { ...jaegerGefreiter, name: 'Bela zimska navlaka kopnene vojske',
  note: 'Bela navlaka preko bluze i pantalona, bez oznaka, samo za nivo sa snegom; šlem ostaje feldgrau.',
  reference: { title: 'Zimske uniforme i šinjeli', href: '/pages/enciklopedija.html#zimske-uniforme-i-sinjeli' } }
const lowpolyFaceOptions = [jaegerUnits, faceOption([
  { id: 'prvobitno', name: 'Prvobitno' },
  { id: 'mladji', name: 'Mlađi', value: true },
])]
const ww2Stories = [
  germanHeavyInfantry,
  germanRifleman,
  {
    ...character('nemacki-strelac-lowpoly-3d', 'Strelac', library, germanLowpolyModule), catalogGroup: ['Vojnici', 'Nemci'],
    looks: [
      // his pixel art cloth in the Wehrmacht's standard feldgrau, RAL 6006, the first he is seen in (owner, 2026-12-03)
      { id: 'feldgrau', name: 'Feldgrau', uniform: jaegerGefreiter, value: {
        dressOf: ({ face, ...choices }) => germanLowpolyModule.dressOf({ ...choices,
          face: face ? germanLowpolyModule.youngFaces.feldgrau : undefined }),
      } },
      { id: 'maskirna', name: 'Maskirna', uniform: jaegerSplinter, value: {
        dressOf: ({ face }) => face ? germanLowpolyModule.youngSplinterDress : germanLowpolyModule.splinterDress,
      } },
      { id: 'zimska', name: 'Zimska', uniform: jaegerSnow, value: {
        dressOf: ({ face }) => face ? germanLowpolyModule.youngSnowDress : germanLowpolyModule.snowDress,
      } },
    ],
    lookOptions: lowpolyFaceOptions,
    weapons: offered(germanGuns, germanLowpolyModule.description),
    create: (stage, way, look, weapon, choices = firstChoices(lowpolyFaceOptions)) =>
      createHeavyInfantry(stage, look, armedModule(germanLowpolyModule, weapon), choices),
  },
  // a civilian suit names no army; the agent stays with the Germans by his role
  { ...character('nacisticki-agent-3d', 'SD agent', library, naziAgentModule), catalogGroup: ['Vojnici', 'Nemci'],
    weapons: offered(germanGuns, naziAgentModule.description),
    create: (stage, way, look, weapon) => createHeavyInfantry(stage, undefined, armedModule(naziAgentModule, weapon)) },
  {
    ...character('nacisticki-oficir-3d', 'SS oficir', gameTitles('kraljevo', 'rajlovac'), naziOfficerModule),
    // his own dress, as in the games: the feldgrau greatcoat of an officer of the Waffen-SS with the badges of Prinz
    // Eugen (owner, 2026-12-03); and the black leather coat with the party's armband his model was made in
    looks: [
      { id: 'feldgrau', name: 'Feldgrau', value: {
        dressOf: ({ unit = prinzEugen, face }) => dressSSOfficerOf({ unit, face }),
      }, uniform: waffenSSOfficerGreatcoat },
      { id: 'kozni-mantil', name: 'Kožni mantil', value: { dressOf: ssOfficerLeatherDressOf }, uniform: blackSS },
    ],
    lookOptions: ssOfficerOptions,
    weapons: offered(germanGuns, naziOfficerModule.description),
    create: (stage, way, look, weapon, choices = firstChoices(ssOfficerOptions)) =>
      createHeavyInfantry(stage, look, armedModule(naziOfficerModule, weapon), choices),
  },
  // his cap is of his model as marshal, and of his clothes as commander
  withPartisanAccessories({
    ...character('marsal-tito-3d', 'Drug Tito', library, marshalLowpolyModule),
    catalogGroup: ['Vojnici', 'Partizani'], uniform: marshalLowpolyUniform,
    looks: [{ id: 'marsalska-1944', name: 'Maršalska 1944', value: {
      dressOf: ({ unit = marshal1944, face = tito1943Face }) => marshalLowpolyDressOf({ unit, face }),
    }, uniform: marshalLowpolyUniform },
    { id: 'komandant', name: 'Komandant', value: { dressOf: commanderDressOf }, uniform: commanderUniform }],
    weapons: [bareHands, ...offered(partisanGuns, marshalLowpolyModule.description)],
    lookOptions: [
      { id: 'unit', name: 'Oznake', choices: [
        { id: 'prema-uniformi', name: 'Prema uniformi' },
        { id: 'marsalske-1944', name: 'Maršalske · NOVJ 1944', value: marshal1944 },
        { id: 'komandantske-1942', name: 'Komandantske · 1942', value: commander1942 },
      ] },
      faceOption([
        { id: 'portret-1943', name: 'Portret 1943', value: tito1943Face },
        { id: 'lice-1944', name: 'Prethodno lice', value: tito1944Face },
      ]),
    ],
    create: (stage, way, look, weapon, choices) =>
      createHeavyInfantry(stage, look, armedModule(marshalLowpolyModule, weapon), choices),
  }, ['kapa']),
  withPartisanAccessories({
    ...character('peko-dapcevic-3d', 'Peko', library, pekoModule),
    catalogGroup: ['Vojnici', 'Partizani'], uniform: pekoUniform,
    looks: [{ id: 'pixel-art', name: 'Pixel art', uniform: pekoUniform, value: {
      dressOf: ({ unit = pekoPixel1944, face = pekoPixelFace }) => pekoPixelDressOf({ unit, face }),
    } }, { id: 'bluza-1944', name: 'Bluza 1944', uniform: pekoUniform, value: {
      dressOf: ({ unit = peko1944, face = pekoFace }) => pekoDressOf({ unit, face }),
    } }],
    weapons: [bareHands, ...offered(partisanGuns, pekoModule.description)],
    accessories: [pekoCap],
    tuning: [capTuning()],
    lookOptions: [
      { id: 'unit', name: 'Oznake', choices: [
        { id: 'prema-izgledu', name: 'Prema izgledu', value: undefined },
        { id: 'novj-1944', name: 'NOVJ · 1944', value: peko1944 },
        { id: 'novj-pixel-art', name: 'NOVJ · Pixel art', value: pekoPixel1944 },
      ] },
      faceOption([
        { id: 'prema-izgledu', name: 'Prema izgledu', value: undefined },
        { id: 'peko-1944', name: 'Peko · 1944', value: pekoFace },
        { id: 'peko-pixel-art', name: 'Peko · Pixel art', value: pekoPixelFace },
      ]),
    ],
    create: (stage, way, look, weapon, choices) => createHeavyInfantry(stage, look, armedModule(pekoModule, weapon), choices),
  }),
  // his cap and holster are of his model
  withPartisanAccessories(withPartisanGuns(infantryStory('partizan-3d', 'Koča', 'Liberated City, Spomenici', partisanModule)),
    ['kapa', 'futrola']),
  // his own cap is of his model
  withPartisanAccessories(withPartisanGuns(infantryStory('partizan-jednostavan-model-3d', 'Sava', 'Liberated City',
    partisanLowpolyModule)), ['kapa']),
  withPartisanAccessories(workerFighter),
  withPartisanAccessories(vlado),
  ...women.map(woman => withPartisanAccessories(woman)),
  {
    ...character('ss-vojnik-3d', 'SS strelac', gameTitles('kraljevo', 'rajlovac'), sSSoldierModule),
    // his own dress, as in the games: the feldgrau greatcoat of the Waffen-SS with the badges of Prinz Eugen, his grey
    // one with the party's armband gone; and the same greatcoat and his helmet's cover in Platanen (owner, 2026-12-03)
    looks: [
      { id: 'feldgrau', name: 'Feldgrau', value: { dressOf: dressSSRiflemanOf }, uniform: waffenSSGreatcoat },
      { id: 'maskirna', name: 'Maskirna', value: { dressOf: dressSSRiflemanCamouflageOf }, uniform: waffenSSGreatcoatCamouflage },
      { id: 'zimska', name: 'Zimska', value: { dressOf: dressSSRiflemanSnowOf }, uniform: waffenSSSnow },
    ],
    lookOptions: [ssUnits, ssRiflemanFaceOption],
    weapons: offered(germanGuns, sSSoldierModule.description),
    create: (stage, way, look, weapon, choices = firstChoices([ssUnits, ssRiflemanFaceOption])) =>
      createHeavyInfantry(stage, look, armedModule(sSSoldierModule, weapon), choices),
  },
  // the bare model belongs to no known army (owner, 2026-11-29); only the Italians dressed on it are shown
  italianSoldierStory,
  // his cap is of his model
  withPartisanAccessories(withPartisanGuns(infantryStory('sovjetski-partizan-3d', 'Nikoletina', 'Liberated City',
    sovietPartisanModule)), ['kapa']),
  chetnikRifleman,
  {
    ...character('cetnik-subara-3d', 'Mitraljezac', gameTitles('kraljevo'), subaraModule), uniform: { ...chetnikMixed, name: 'Maslinasta bluza, braon pantalone i crna šubara s kokardom' },
    looks: [
      { id: 'original', name: 'Osnovna' },
      { id: 'pixel-art', name: 'Pixel art', value: true },
    ],
    lookOptions: [subaraFaceOption],
    async create(stage, way, pixelArt, weapon, { face } = {}) {
      await requestModels(soldierModels(stage, subaraModule.models, subaraModule.description), { parallelAnimations: true })
      const { body, model } = makeCharacter({ ...soldierOf(stage, subaraModule.description), dress: undefined })
      stage.setLook = subaraModule.subaraLooks(model.mesh, stage.session.scope, face)
      stage.setLook(pixelArt)
      stage.add(body, model)
      return body
    },
  },
  {
    ...character('cetnik-lowpoly-3d', 'Strelac', gameTitles('ostrelj'), chetnikLowpolyModule), uniform: chetnikField,
    // the simple figure the Chetniks of Oštrelj are, seen only from afar: the rifleman, and the machine gunner in his šubara
    looks: [
      { id: 'sajkaca', name: 'Šajkača' },
      { id: 'subara', name: 'Šubara', value: chetnikLowpolyModule.subaraModel,
        uniform: { ...chetnikField, name: 'Poljska uniforma bivše Jugoslovenske vojske, crna šubara s kokardom' } },
    ],
    async create(stage, way, model = chetnikLowpolyModule.meshModel) {
      const description = { ...chetnikLowpolyModule.description, model }
      await requestModels(soldierModels(stage, [model, description.twoHandedWeapon], description), { parallelAnimations: true })
      const { body, model: view } = makeCharacter(soldierOf(stage, description))
      stage.add(body, view)
      return body
    },
  },
].flat()

/**
 * `story`, whose soldier may also be shown with bare hands: its own weapons, or the one it holds, by its name, and then
 * bare hands; a grenadier, whose choice is his grenade, can put it down too; one who already has bare hands stays as
 * he is.
 */
function withBareHands(story) {
  if (story.weapons?.some(({ value }) => value === bareHands.value)) return story
  const firearm = story.firearm ?? story.block?.description?.firearm
  const name = weaponStatistics[firearm]?.name ?? 'Oružje'
  const weapons = story.weapons ?? [{ id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, firearm }]
  return {
    ...story, weapons: [...weapons, bareHands], lookOptions: [...story.lookOptions ?? [], idleOption(bareHandClips.idle)],
    // the choices as they came, as a story without them makes its own first ones
    create(stage, way, look, weapon, ...choices) {
      stage.bareHands = weapon === bareHands.value
      stage.idle = choices[0]?.idle
      return story.create(stage, way, look, stage.bareHands ? undefined : weapon, ...choices)
    },
  }
}
/**
 * `story` with the standard setting of the gun in the hands if any gun of its own choice is held in both, as the worker's
 * guns, which are not his model's.
 */
const withGunTuning = story => story.tuning?.includes(gunTuning) || !story.weapons?.some(({ value }) => value?.model?.hold)
  ? story : { ...story, tuning: [...story.tuning ?? [], gunTuning] }
export const ww2 = ww2Stories.map(withGunTuning).map(withBareHands)

/** Preview the Hotchkiss barrel above and below its level position. */
function barrelControls(body, gun) {
  const positions = { 'Spusti cev': MathUtils.degToRad(6), 'Podigni cev': MathUtils.degToRad(-6) }
  const act = body.act.bind(body)
  let target = gun.rotation.x
  Object.defineProperty(body, 'acts', { value: [...body.acts, ...Object.keys(positions)] })
  body.act = action => {
    if (!Object.hasOwn(positions, action)) return act(action)
    if (body.alive) target = positions[action]
  }
  return dt => {
    if (body.dead) return
    const step = MathUtils.degToRad(30) * dt
    gun.rotation.x += MathUtils.clamp(target - gun.rotation.x, -step, step)
  }
}

function tankStory(id, name, game, module, { aimBarrel = false, physical } = {}) {
  const story = character(id, name, game, module)
  return {
    ...story, catalogGroup: ['Vozila'], subgroup: 'Tenkovi',
    async create(stage) {
      await requestModels(module.models)
      const { body, model } = makeCharacter(module.description, { wreckState: true })
      body.physical = physical
      const turnBarrel = aimBarrel ? barrelControls(body, model.mesh.getObjectByName('gun')) : null
      stage.add(body, model)
      stage.controllers.push({
        update(dt = 0) {
          body.steer({ ahead: body.state === 'move' ? 1 : 0 })
          turnBarrel?.(dt)
        },
      })
      return body
    },
  }
}

const hotchkissPaint = [
  { id: 'ustanicki', name: 'Ustanički', file: 'tank/hotchkiss-h35/ustanicki-dunkelgrau.glb' },
  { id: 'nemacki', name: 'Nemački', file: 'tank/hotchkiss-h35/nemacki-dunkelgrau.glb' },
  { id: 'francuski', name: 'Francuski', file: 'tank/hotchkiss-h35.glb' },
].map(({ file, ...look }) => {
  const model = { ...hotchkissModule.description.model, file }
  return { ...look, value: tankStory('hotchkiss-h35-3d', 'Hotchkiss H35', 'Siege of Kraljevo', {
    models: [model], description: { ...hotchkissModule.description, model },
  }, { aimBarrel: true, physical: modelStatistics['hotchkiss-h35'] }) }
})

export const vehicles = [
  tankStory('tenk-3d', 'Renault FT', gameTitles('rajlovac'), tankModule, { physical: modelStatistics['renault-ft'] }),
  {
    ...tankStory('hotchkiss-h35-3d', 'Hotchkiss H35', 'Siege of Kraljevo', hotchkissModule, { aimBarrel: true, physical: modelStatistics['hotchkiss-h35'] }),
    looks: hotchkissPaint,
    create: (stage, _way, look = hotchkissPaint[0].value) => look.create(stage),
  },
]
