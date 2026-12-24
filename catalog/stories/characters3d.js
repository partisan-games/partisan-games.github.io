import weaponStatistics from '/data/weaponStatistics.json' with { type: 'json' }
import { murgeInfantry } from '/core/actor/soldiers/uniforms.js'
import Stage3D from '../Stage3D.js'
import { turretsOf } from '../turretKeys.js'
import tankPlayerControls from '../tankPlayerControls.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'
import { regular } from '/core3d/actor/derived/ww2/partisanLooks.js'
import { figureOf, lookBook } from '/core3d/actor/looks/lookBook.js'
import { germanGuns, ownFirst, partisanGuns, titoGuns } from '/core3d/actor/derived/ww2/weaponPackages.js'
import { clipFor } from '/core3d/actor/characters/fall.js'
import { italianWeapons } from '/core3d/actor/derived/ww2/italianLooks.js'
import { poseSurrender, surrenderArms, surrenderWeight } from '/core3d/actor/characters/surrenderPose.js'
import { loadedModel, requestModels } from '/core3d/assets/models.js'
import optimizeGeometry from '/core3d/assets/optimizeGeometry.js'
import { makePreviewCharacter as makeCharacter, makeCharacterBody } from '/core3d/actor/characters/makeCharacter.js'
import { salute, saluting } from '/core3d/actor/characters/salute.js'
import { poseClips } from '/core3d/actor/characters/poses.js'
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
import * as italianLowpolyModule from '/core3d/actor/derived/ww2/ItalianLowpoly.js'
import { germanHelmet } from '/core3d/actor/characters/germanHelmet.js'
import * as chetnikLowpolyModule from '/core3d/actor/derived/ww2/ChetnikLowpoly.js'
import GrenadeHand, { grenades } from '/core/gameplay/bodies/characters/GrenadeHand.js'
import GrenadeModel, { grenadeModels } from '/core3d/actor/GrenadeModel.js'
import GrenadeInHand from '/core3d/actor/characters/GrenadeInHand.js'
import armedWith, { bareHandClips } from '/core3d/actor/characters/armedWith.js'
import * as naziAgentModule from '/core3d/actor/derived/ww2/NaziAgent.js'
import * as naziOfficerModule from '/core3d/actor/derived/ww2/NaziOfficer.js'
import * as partisanModule from '/core3d/actor/derived/ww2/Partisan.js'
import * as partisanLowpolyModule from '/core3d/actor/derived/ww2/PartisanLowpoly.js'
import * as resistanceFighterModule from '/core3d/actor/derived/ww2/ResistanceFighter.js'
import * as partisanWomen from '/core3d/actor/derived/ww2/PartisanWomen.js'
import * as milkaLowpolyModule from '/core3d/actor/derived/ww2/MilkaLowpoly.js'
import { popVlado } from '/core3d/actor/derived/ww2/PopVlado.js'
import { capLooks, tuneWornCap, wornCapName } from '/core3d/actor/derived/ww2/PartisanCap.js'
import { titoCap, workerCap } from '/catalog/ownCap.js'
import { beltGrenadeName, tuneBeltGrenade } from '/core3d/actor/derived/ww2/BeltGrenade.js'
import { tuneWornPack, wearOwnPack, wornPackName } from '/core3d/actor/derived/ww2/CapturedPack.js'
import { spoonGrenadePlaces, spoonGrenades, withOwnAccessories } from '/core3d/actor/derived/ww2/accessoryPackages.js'
import { accessory, takeOffAccessory, wearAccessory } from '/core3d/actor/characters/accessories.js'
import * as sSSoldierModule from '/core3d/actor/derived/ww2/SSSoldier.js'
import * as soldierModule from '/core3d/actor/derived/ww2/Soldier.js'
import * as sovietPartisanModule from '/core3d/actor/derived/ww2/SovietPartisan.js'
import * as nikoletinaModule from '/core3d/actor/derived/ww2/nikoletinaLook.js'
import * as workerModule from '/core3d/actor/derived/ww2/Worker.js'
import * as prisonerModule from '/core3d/actor/derived/ww2/Prisoner.js'
import Posture from '/core/gameplay/bodies/characters/Posture.js'
import * as tankModule from '/core3d/actor/derived/Tank.js'
import modelStatistics from '/data/modelStatistics.json' with { type: 'json' }
import { marshalLowpolyModule } from '/core3d/actor/derived/ww2/Tito.js'
import * as pekoModule from '/core3d/actor/derived/ww2/Peko.js'
import * as hotchkissModule from '/core3d/actor/derived/Hotchkiss.js'
import { vehicleGroup } from '../vehicleGroups.js'

const { mountMetalPipe, pipeSwingModel, smoothPipeSwing } = workerPipeModule
/** The looks of `character` of the look book as the catalogue lists them, each by its id, which `figureOf` takes. */
const bookLooks = character => lookBook[character].looks.map(({ id, name, uniform }) => ({ id, name, uniform, value: id }))
/** The options of `character` of the look book as the catalogue lists them, each choice by its id, which `figureOf` takes. */
const bookOptions = character => lookBook[character].options.map(({ id, name, choices }) =>
  ({ id, name, choices: choices.map(choice => ({ ...choice, value: choice.id })) }))

/** The guns of `pack`, an army's package, as a story offers them in any clothes, the one `description` holds first. */
const offered = (pack, description) => ownFirst(pack, description.twoHandedWeapon ?? description.rightHandWeapon)
  .map(gun => ({ id: gun.id, name: gun.name, value: gun, firearm: gun.firearm }))
/** `gun` of `weaponModels` as `description` holds it: by its own hold of it (`heldGuns`), or as its own gun, if either. */
const heldBy = (description, gun) => [...description.heldGuns ?? [], description.twoHandedWeapon]
  .find(own => own?.file === gun.file) ?? gun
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

const characterStory = (id, name, block, Character) => ({
  id, name, block, stage: Stage3D,
  ...block.description?.model?.catalogId === id && { model: block.description.model },
  // the gun in both hands, set by hand to try how it is held, of every soldier (owner, 2026-12-02)
  ...block.description?.twoHandedWeapon && { tuning: [gunTuning] },
  create: async stage => {
    // every soldier salutes here, though a game loads the salute only where it uses it (owner, 2026-12-01)
    await requestModels(block.description ? soldierModels(stage, block.models, block.description) : block.models)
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

const plainWorker = characterStory('radnik-3d', 'Radnik', workerModule)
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
    await requestModels([description.model])
    const { body, model } = makeCharacter(description)
    stage.add(body, model)
    return { body, view: model }
  }
  await requestModels([pipeSwingModel])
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
 * A soldier of `block` on the stage in `look`, a figure of the look book, holding `weapon`, or his own gun without one,
 * a grenadier with grenades of `bomb`, wearing the accessories `worn` but with bare hands; one who `surrenders` can
 * surrender, as only the Italians of Jablanica do in a game (owner, 2026-11-29).
 */
async function createInfantry(stage, block, look, { weapon, bomb, worn = [], surrenders = false } = {}) {
  const grenadier = bomb && block.grenadier
  // he holds the chosen gun, and stands, moves and fires as it brings
  const own = grenadier ?? block.description
  const gun = weapon && heldBy(own, weapon.model)
  const soldier = soldierOf(stage, gun ? armedWith(own, gun) : own)
  // the saluting model in place of the plain one, not beside it: each is a whole model with its clips
  const models = [...block.models.filter(model => model !== block.description.model), soldier.model]
  await requestModels([...models, ...gun ? [gun] : [],
    ...grenadier ? [grenadeModels[bomb]] : [], ...worn.flatMap(accessory => accessory.models)])
  const { body, model } = makeCharacter({ ...soldier, dress: undefined })
  if (grenadier && !stage.bareHands) addGrenades(stage, body, model, bomb)
  if (!stage.bareHands) for (const accessory of worn) wearAccessory(model.mesh, accessory)
  stage.add(body, model)
  if ('crouched' in body) await fallFromCrouch(body, model)
  const infantry = enableInfantryLooks(stage, model)
  if (!surrenders) {
    stage.setLook(look)
    return body
  }
  const arms = surrenderArms(model.mesh)
  let surrendered = false, raised = 0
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
  stage.add({ update: dt => {
    if (!surrendered) return
    raised += dt
    poseSurrender(model.mesh, model.mesh, arms, surrenderWeight(raised))
  } })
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

/** One of `block` who throws spoon grenades holds his own gun and wears them on his belt, an accessory (owner, 2026-12-03). */
const grenadesOf = block => block.grenadier ? { bomb: 'spoon', worn: spoonGrenades } : {}

/**
 * Lets the soldier on `stage` change into another look of `character` of the look book, by its id, in `choices`.
 */
function changesLooks(stage, character, choices) {
  const { setLook } = stage
  stage.setLook = lookId => setLook(figureOf(character, lookId, choices))
}

/** A soldier of `block`, `character` of the look book, in its looks and options. */
function infantryStory(id, name, block, character) {
  const options = bookOptions(character)
  return {
    ...characterStory(id, name, block), uniform: lookBook[character].uniform,
    ...block.description?.model?.catalogId === id && { model: block.description.model },
    looks: bookLooks(character),
    ...block.grenadier && { accessories: spoonGrenades },
    ...options.length && { lookOptions: options },
    async create(stage, way, lookId, weapon, choices) {
      const body = await createInfantry(stage, block, figureOf(character, lookId, choices), { weapon, ...grenadesOf(block) })
      changesLooks(stage, character, choices)
      return body
    },
  }
}

/** Shot while crouched, he falls from the crouch and lies there, as a fighter in a fort does in Jablanica. */
async function fallFromCrouch(body, model) {
  await requestModels([regular])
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
    // its clothes first, and its dress over them, as the games wear a look
    dressFighter(mesh, look?.outfit, textures, look?.hatColor)
    look?.dress?.(mesh, textures)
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
 * The soldier of `module`, as the SS machine gunners and the flamethrower share one body, in `dress`, a look of the look
 * book, a grenadier with grenades of `bomb`.
 */
async function createHeavyInfantry(stage, module, dress, bomb) {
  await requestModels([...soldierModels(stage, module.models, module.description), ...bomb ? [grenadeModels[bomb]] : []])
  const { body, model } = makeCharacter(soldierOf(stage, { ...module.description, dress }))
  if (bomb && !stage.bareHands) addGrenades(stage, body, model, bomb)
  stage.add(body, model)
  return body
}

/** `module`, a character's, holding `gun` of a package as it holds it, or as it is with none, and what to load for it. */
function armedModule(module, gun) {
  if (!gun?.model) return module
  const held = heldBy(module.description, gun.model)
  const description = armedWith(module.description, held)
  return { ...module, description,
    models: [...module.models.filter(model => model !== module.description.model), description.model, held] }
}

/** The story of `character` of the look book, shown on the body of `block`, in its looks and options. */
const bookStory = (id, name, block, character) => {
  const options = bookOptions(character)
  return { ...characterStory(id, name, block), looks: bookLooks(character), ...options.length && { lookOptions: options } }
}
/** The dress of the look `lookId` of `character` of the look book in `choices`. */
const dressOf = (character, lookId, choices) => figureOf(character, lookId, choices).dress

const germanRifleman = {
  ...bookStory('nemacki-vojnik-3d', 'Pešadijski strelac', germanSoldierModule, 'germanRifleman'),
  weapons: offered(germanGuns, germanSoldierModule.description),
  // he throws a stick grenade, so it is tried here before a game hands him one (owner, 2026-11-29)
  async create(stage, way, lookId, weapon, choices) {
    const { grenadier, models: own, meshModel } = germanSoldierModule
    const { description, models } = armedModule({ models: [grenadier.model, ...own.filter(model => model !== meshModel)],
      description: { ...grenadier, dress: dressOf('germanRifleman', lookId, choices) } }, weapon)
    const soldier = soldierOf(stage, description)
    await requestModels([...soldierModels(stage, models, description), grenadeModels.stick])
    const { body, model } = makeCharacter(soldier)
    if (!stage.bareHands) addGrenades(stage, body, model, 'stick')
    stage.add(body, model)
    return body
  },
}
/** `dress`, and `worn`, an accessory, over it. */
const wearingToo = (dress, worn) => (mesh, ...rest) => {
  dress(mesh, ...rest)
  wearAccessory(mesh, worn)
}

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
  ...bookStory('nemacki-ss-mitraljezac-3d', 'SS mitraljezac', germanMachineGunnerModule, 'ssGunner'),
  // the MG 34 as the gunner of the levels of 1941 holds it
  weapons: [...offered(germanGuns, germanMachineGunnerModule.description).map(gun => gun.id === 'mg34'
    ? { ...gun, block: germanMachineGunnerMG34Module } : gun),
  { id: 'bacac-plamena', name: 'Bacač plamena', value: germanFlameThrowerModule, block: germanFlameThrowerModule,
    firearm: 'flammenwerfer35' }],
  // his own pack, put on and off and moved as the partisans' spoil is (owner, 2026-12-06)
  accessories: [ssGunnerPack],
  tuning: [gunTuning, packTuning],
  create: (stage, way, lookId, weapon, choices) =>
    createHeavyInfantry(stage, weapon === germanFlameThrowerModule ? weapon : armedModule(germanMachineGunnerModule, weapon),
      wearingToo(dressOf('ssGunner', lookId, choices), ssGunnerPack)),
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
 * The partisan cap on a partisan's head, in any of its looks (`capLooks`), from the one worn, `look`, as the figure's
 * clothes draw it (`capLook`), as Peko's in pixel art; or a figure's own modelled cap, without one; moved and sized by
 * hand to try how it sits (owner, 2026-12-02).
 */
const capTuning = (look, { id = 'kapa', name = 'Kapa' } = {}) => ({
  id, name, accessory: id,
  controls: [
    ...look ? [{ key: 'look', value: look, options: capLooks.map(({ id, name }) => ({ value: id, name })) }] : [],
    { key: 'size', name: 'Veličina', value: 1, min: .7, max: 1.3, step: .01 },
    { key: 'up', name: 'Visina', value: 0, min: -.05, max: .05, step: .002 },
    { key: 'forward', name: 'Nazad–napred', value: 0, min: -.05, max: .05, step: .002 },
    { key: 'aside', name: 'Bočno', value: 0, min: -.05, max: .05, step: .002 },
    // in degrees, its front up
    { key: 'tilt', name: 'Nagib (°)', value: 0, min: -30, max: 30, step: 1 },
  ],
  apply(stage, values) {
    const cap = stage.scene.getObjectByName(wornCapName)
    if (!cap || id !== 'kapa' && cap.userData.accessory !== id) return
    const own = values.look === look && cap.userData.worn.mesh.userData.capLook
    tuneWornCap(cap, { ...values, ...own && { look: own }, tilt: values.tilt * Math.PI / 180 })
  },
})

/**
 * `story` of a figure that wears `cap` of its uniform: worn as it is made and as it changes its look, listed among its
 * accessories and moved as the partisan cap is (owner).
 */
const withOwnCap = (story, cap) => ({
  ...story,
  accessories: [cap, ...(story.accessories ?? []).filter(({ id }) => id !== cap.id)],
  tuning: [...story.tuning ?? [], ...story.tuning?.some(({ id }) => id === 'kapa') ? [] : [capTuning()]],
  async create(stage, ...rest) {
    const body = await story.create(stage, ...rest)
    const putOn = () => {
      const figure = stage.meshOf(body)
      if (!figure) return
      takeOffAccessory(figure, cap.id)
      wearAccessory(figure, cap)
    }
    putOn()
    const { setLook } = stage
    if (setLook) stage.setLook = look => {
      setLook(look)
      putOn()
    }
    return body
  },
})

/**
 * A partisan, `block` of `partisanFigure`, `character` of the look book, in any of its looks, holding any gun of the
 * partisan package.
 */
function figureStory(id, name, block, character) {
  const weapons = offered(partisanGuns, block.description)
  const options = bookOptions(character)
  return {
    ...characterStory(id, name, block), uniform: lookBook[character].uniform, looks: bookLooks(character),
    ...options.length && { lookOptions: options },
    tuning: [capTuning(block.capSeat?.look ?? 'sutjeska'), gunTuning, ...grenadeTunings(block.grenades)],
    accessories: block.accessories,
    weapons,
    async create(stage, way, lookId, gun = weapons[0].value, choices) {
      // the chosen gun as the figure holds it, standing, moving and firing as it is carried, and throwing the grenades on
      // the belt
      const weapon = heldBy(block.description, gun.model)
      const description = armedWith(block.description, weapon)
      const grenade = !stage.bareHands && block.grenades?.[0][0]
      const models = [...block.models.filter(each => each !== block.description.model), description.model, weapon]
      await requestModels([...soldierModels(stage, models, description), ...grenade ? [grenadeModels[grenade]] : []])
      const { body, model } = makeCharacter(soldierOf(stage, description))
      if (grenade) addGrenades(stage, body, model, grenade)
      stage.add(body, model)
      enableInfantryLooks(stage, model)
      changesLooks(stage, character, choices)
      stage.setLook(lookId)
      return body
    },
  }
}

/** A woman of the Partisans, `block` of `PartisanWomen`, `character` of the look book. */
const womanStory = (id, name, block, character) => ({ ...figureStory(id, name, block, character), secondBand: true })

const women = [
  womanStory('partizanka-milka-3d', 'Milka', partisanWomen.milka, 'milka'),
  womanStory('partizanka-danica-3d', 'Danica', partisanWomen.danica, 'danica'),
  womanStory('partizanka-jela-3d', 'Jela', partisanWomen.jela, 'jela'),
  womanStory('partizanka-zora-3d', 'Zora', partisanWomen.zora, 'zora'),
  womanStory('partizanka-mira-3d', 'Mira', partisanWomen.mira, 'mira'),
]

const vlado = figureStory('pop-vlado-3d', 'Pop Vlado', popVlado, 'vlado')

const resistanceFighter = infantryStory('borac-pokreta-otpora-3d', 'Radnik', resistanceFighterModule, 'worker')

/** What a worker of the resistance holds besides a partisan gun, whatever he wears. */
const bareHands = { id: 'goloruk', name: 'Bez oružja', value: 'unarmed' }
/**
 * The clips a soldier with bare hands can stand at rest in, his own `own` first, and the poses games give him
 * (`poseClips`) but the one with a gun in the lap, offered only while he has bare hands (owner).
 */
const idleOption = own => ({ id: 'idle', name: 'Mirovanje', weapon: bareHands.value,
  choices: [...new Set([own, 'Standing Idle', 'Neutral Idle', 'Breathing Idle',
    ...Object.entries(poseClips).filter(([pose]) => pose !== 'sitGun').map(([, clip]) => clip)])]
    .map(clip => ({ id: clip.toLowerCase().replaceAll(' ', '-'), name: clip.replace(' Idle', ''), value: clip })) })
const pipe = { id: 'cev', name: 'Cev', value: 'pipe', block: workerPipeModule }

const workerFaceChoices = lookBook.worker.options.find(({ id }) => id === 'face').choices
/** The prisoner of `prisonerModule.prisonerLooks` whose face is the worker's face `faceId`, if it is a prisoner's. */
const prisonerOf = faceId => workerFaceChoices.find(({ id }) => id === faceId)?.value.prisoner
/**
 * The worker's options of the book, his face and cap, a prisoner's face, who with the pipe moves as the man of his
 * level, with his figure.
 */
const workerOptions = bookOptions('worker').map(option => option.id !== 'face' ? option : { ...option,
  choices: option.choices.map(choice => prisonerOf(choice.id) === undefined ? choice : { ...choice, block: prisonerModule }) })

/** Dresses `mesh` in `clothes`, as a look of the worker is, its pictures disposed with the stage. */
function dressWorker(stage, mesh, clothes) {
  const textures = new Map()
  stage.session.scope.add(() => textures.forEach(texture => texture.dispose()))
  clothes.dress?.(mesh, textures)
  dressFighter(mesh, clothes.outfit, textures, clothes.hatColor)
}

const workerGuns = offered(partisanGuns, resistanceFighterModule.description)

/**
 * A worker of the resistance in his look `lookId` of the look book, with his face and cap of `choices`, holding
 * `weapon`: bare hands, the pipe or a partisan gun. One with a prisoner's face and the pipe moves as that man in his
 * level.
 */
async function createWorker(stage, way, lookId, weapon = workerGuns[0].value, choices = {}) {
  const dressed = figureOf('worker', lookId, choices)
  const prisoner = prisonerOf(choices.face)
  if (prisoner !== undefined && weapon === 'pipe') return createPrisoner(stage, prisoner, dressed)
  if (weapon === 'unarmed' || weapon === 'pipe') {
    const { body, view } = await makeWorker(stage, weapon, choices.idle)
    dressWorker(stage, view.mesh, dressed)
    return body
  }
  const body = await createInfantry(stage, resistanceFighterModule, dressed, { weapon, ...grenadesOf(resistanceFighterModule) })
  // bare hands, the pipe and a gun have their own clips, and a face is no look, so he is made anew
  delete stage.setLook
  return body
}

/**
 * The worker of the resistance: his variations are his clothes, which the camp's prisoners wear too, and his face, cap
 * and weapons go with every one of them (owner, 2026-12-03).
 */
const workerFighter = {
  ...worker, name: resistanceFighter.name,
  catalogGroup: resistanceFighter.catalogGroup,
  looks: resistanceFighter.looks.map(look => ({ ...look, block: resistanceFighter.block })),
  lookOptions: [...workerOptions, idleOption(workerModule.description.animDict.idle)],
  weapons: [...workerGuns, pipe, bareHands],
  create: (stage, way, lookId, weapon, choices) => createWorker(stage, way, lookId, weapon, choices),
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
  await requestModels(prisonerModule.models)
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

const chetnikRifleman = infantryStory('cetnik-strelac-3d', 'Strelac (šubara)', chetnikModule, 'chetnikRifleman')

const italianChoices = id => lookBook.italian.options.find(option => option.id === id).choices

/**
 * The Italian soldier of the Murge division, of a face, kit, branch and gun each chosen on its own, as in the
 * catalogue the SS gunner (owner, 2026-12-03); the soldiers of Jablanica and the mortar crew are named choices of them.
 */
const italianSoldierStory = {
  ...characterStory('italijanski-vojnik-3d', 'Vojnik', soldierModule),
  uniform: murgeInfantry,
  lookOptions: bookOptions('italian').filter(({ id }) => id === 'branch' || id === 'face'),
  accessories: italianChoices('kit').map(({ value }) => value),
  weapons: italianChoices('weapon').map(({ id, name, value, firearm }) => ({ id, name, value, firearm })),
  create: (stage, way, look, weapon = italianWeapons.rifle, choices) =>
    createInfantry(stage, soldierModule, figureOf('italian', 'grigioverde', choices), { weapon, surrenders: true }),
}

const nikoletina = infantryStory('sovjetski-partizan-3d', 'Nikoletina', sovietPartisanModule, 'nikoletina')
// his pixel art reshapes his figure, so it is made anew
const nikoletinaStory = { ...nikoletina,
  looks: nikoletina.looks.map(look => look.id === 'pixel-art' ? { ...look, block: nikoletinaModule } : look) }
const ww2Stories = [
  germanHeavyInfantry,
  germanRifleman,
  {
    ...bookStory('nemacki-strelac-lowpoly-3d', 'Strelac lowpoly', germanLowpolyModule, 'germanLowpoly'), catalogGroup: ['Vojnici', 'Nemci'],
    accessories: [germanHelmet],
    weapons: offered(germanGuns, germanLowpolyModule.description),
    // he throws a stick grenade, as he does at the armoured car in Dalmatia, tried here first (owner)
    create: (stage, way, lookId, weapon, choices) => {
      const { grenadier, models, meshModel } = germanLowpolyModule
      const module = { models: [grenadier.model, ...models.filter(model => model !== meshModel)], description: grenadier }
      const dress = dressOf('germanLowpoly', lookId, choices)
      return createHeavyInfantry(stage, armedModule(module, weapon), wearingToo(dress, germanHelmet), 'stick')
    },
  },
  // a civilian suit names no army; the agent stays with the Germans by his role
  { ...characterStory('nacisticki-agent-3d', 'SD agent', naziAgentModule), catalogGroup: ['Vojnici', 'Nemci'],
    weapons: offered(germanGuns, naziAgentModule.description),
    create: (stage, way, look, weapon) => createHeavyInfantry(stage, armedModule(naziAgentModule, weapon), dressOf('agent')) },
  {
    ...bookStory('nacisticki-oficir-3d', 'SS oficir', naziOfficerModule, 'ssOfficer'),
    weapons: offered(germanGuns, naziOfficerModule.description),
    create: (stage, way, lookId, weapon, choices) =>
      createHeavyInfantry(stage, armedModule(naziOfficerModule, weapon), dressOf('ssOfficer', lookId, choices)),
  },
  // his marshal's cap is of his model; his commander's cap is an accessory; he opens with his Walther PP (owner)
  withPartisanAccessories({
    ...bookStory('marsal-tito-3d', 'Tito', marshalLowpolyModule, 'tito'),
    catalogGroup: ['Vojnici', 'Partizani'], uniform: lookBook.tito.uniform,
    weapons: [...offered(titoGuns, marshalLowpolyModule.description), bareHands],
    accessories: [titoCap],
    tuning: [capTuning('peko')],
    create: (stage, way, lookId, weapon, choices) =>
      createHeavyInfantry(stage, armedModule(marshalLowpolyModule, weapon), dressOf('tito', lookId, choices)),
  }),
  withPartisanAccessories({
    ...bookStory('peko-dapcevic-3d', 'Peko', pekoModule, 'peko'),
    catalogGroup: ['Vojnici', 'Partizani'], uniform: lookBook.peko.uniform,
    weapons: [bareHands, ...offered(partisanGuns, pekoModule.description)],
    accessories: [pekoModule.pekoCap],
    tuning: [capTuning('peko')],
    create: (stage, way, lookId, weapon, choices) =>
      createHeavyInfantry(stage, armedModule(pekoModule, weapon), dressOf('peko', lookId, choices)),
  }),
  // his cap and holster are of his model
  withPartisanAccessories(withPartisanGuns(infantryStory('partizan-3d', 'Koča', partisanModule, 'koca')),
    ['kapa', 'futrola']),
  // his own cap is of his model
  withPartisanAccessories(withPartisanGuns(infantryStory('partizan-jednostavan-model-3d', 'Sava', partisanLowpolyModule,
    'sava')), ['kapa']),
  withPartisanAccessories(withOwnCap(workerFighter, workerCap)),
  withPartisanAccessories(vlado),
  ...women.map(woman => withPartisanAccessories(woman)),
  {
    ...characterStory('partizanka-milka-lowpoly-3d', 'Milka lowpoly', milkaLowpolyModule),
    catalogGroup: ['Vojnici', 'Partizani'], uniform: lookBook.milka.uniform, secondBand: true,
    weapons: [bareHands], accessories: milkaLowpolyModule.accessories,
  },
  {
    ...bookStory('ss-vojnik-3d', 'SS strelac', sSSoldierModule, 'ssRifleman'),
    weapons: offered(germanGuns, sSSoldierModule.description),
    accessories: [sSSoldierModule.ownPack],
    create: (stage, way, lookId, weapon, choices) =>
      createHeavyInfantry(stage, armedModule(sSSoldierModule, weapon), dressOf('ssRifleman', lookId, choices)),
  },
  // the bare model belongs to no known army (owner, 2026-11-29); only the Italians dressed on it are shown
  italianSoldierStory,
  withOwnCap({ ...infantryStory('italijanski-strelac-lowpoly-3d', 'Strelac lowpoly', italianLowpolyModule, 'italianLowpoly'),
    model: italianLowpolyModule.meshModel,
    catalogGroup: ['Vojnici', 'Italijani'] }, italianLowpolyModule.sideCap),
  // his cap is of his model
  withPartisanAccessories(withPartisanGuns(nikoletinaStory), ['kapa']),
  chetnikRifleman,
  {
    ...bookStory('cetnik-subara-3d', 'Mitraljezac', subaraModule, 'chetnikGunner'), uniform: lookBook.chetnikGunner.uniform,
    create: (stage, way, lookId, weapon, choices) =>
      createHeavyInfantry(stage, subaraModule, dressOf('chetnikGunner', lookId, choices)),
  },
  {
    ...characterStory('cetnik-lowpoly-3d', 'Četnik lowpoly', chetnikLowpolyModule), uniform: lookBook.chetnikLowpoly.uniform,
    model: chetnikLowpolyModule.meshModel,
    accessories: [chetnikLowpolyModule.subara, chetnikLowpolyModule.sajkaca],
    tuning: [gunTuning, capTuning(undefined, chetnikLowpolyModule.subara), capTuning(undefined, chetnikLowpolyModule.sajkaca)],
    async create(stage) {
      const { description, models, subara } = chetnikLowpolyModule
      await requestModels(soldierModels(stage, models, description))
      const { body, model } = makeCharacter(soldierOf(stage, description))
      wearAccessory(model.mesh, subara)
      stage.add(body, model)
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

function tankStory(id, name, module, { physical } = {}) {
  const story = characterStory(id, name, module)
  return {
    ...story, catalogGroup: vehicleGroup('tank'),
    ...module.description.model.catalogId === id && { model: module.description.model },
    ...module.looks && { looks: module.looks },
    async create(stage, _way, look) {
      const description = look?.model ? { ...module.description, model: look.model } : module.description
      await requestModels(look?.model ? [look.model] : module.models)
      const { body, model } = makeCharacter(description, { wreckState: true })
      body.physical = physical
      stage.add(body, model)
      tankPlayerControls(stage, body, turretsOf(model.mesh))
      return body
    },
  }
}

export const vehicles = [
  tankStory('tenk-3d', 'Renault FT', tankModule, { physical: modelStatistics['renault-ft'] }),
  tankStory('hotchkiss-h35-3d', 'Hotchkiss H35', hotchkissModule, { physical: modelStatistics['hotchkiss-h35'] }),
]
