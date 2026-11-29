import { gameTitles } from '/games.js'
import { partisanMixed, chetnikMixed, kocaUniform, savaUniform, kraljevoInfantry } from '/core/actor/uniforms.js'
import { MathUtils, NearestFilter, NearestMipmapLinearFilter } from 'three'
import Stage3D from '../Stage3D.js'
import dressFighter, { outfitTexture } from '/core3d/actor/characters/dressFighter.js'
import { variants, infantryWeapons, regular } from '/core3d/actor/derived/ww2/partisanLooks.js'
import { clipFor } from '/core3d/actor/characters/fall.js'
import * as italianLooksModule from '/core3d/actor/derived/ww2/italianLooks.js'
import { poseSurrender, surrenderArms } from '/core3d/actor/characters/surrenderPose.js'
import { loadedModel, requestModels } from '/core3d/assets/models.js'
import optimizeGeometry from '/core3d/assets/optimizeGeometry.js'
import makeCharacter, { makeCharacterBody } from '/core3d/actor/characters/makeCharacter.js'
import Character from '/core/gameplay/bodies/characters/Character.js'
import CharacterModel from '/core3d/actor/characters/CharacterModel.js'
import * as workerPipeModule from '/core3d/actor/derived/ww2/WorkerPipe.js'
import * as chetnikModule from '/core3d/actor/derived/ww2/Chetnik.js'
import * as subaraModule from '/core3d/actor/derived/ww2/ChetnikSubara.js'
import * as germanFlameThrowerModule from '/core3d/actor/derived/ww2/GermanFlameThrower.js'
import * as germanMachineGunnerModule from '/core3d/actor/derived/ww2/GermanMachineGunner.js'
import * as germanMachineGunnerMG34Module from '/core3d/actor/derived/ww2/GermanMachineGunnerMG34.js'
import * as germanSoldierModule from '/core3d/actor/derived/ww2/GermanSoldier.js'
import GrenadeHand, { grenades } from '/core/gameplay/bodies/characters/GrenadeHand.js'
import GrenadeModel, { grenadeModels } from '/core3d/actor/GrenadeModel.js'
import GrenadeInHand from '/core3d/actor/characters/GrenadeInHand.js'
import * as naziAgentModule from '/core3d/actor/derived/ww2/NaziAgent.js'
import * as naziOfficerModule from '/core3d/actor/derived/ww2/NaziOfficer.js'
import * as partisanModule from '/core3d/actor/derived/ww2/Partisan.js'
import * as sutjeskaModule from '/core3d/actor/derived/ww2/sutjeskaLook.js'
import * as partisanLowpolyModule from '/core3d/actor/derived/ww2/PartisanLowpoly.js'
import shapeSavoBlouse from '/core3d/actor/derived/ww2/savoBlouse.js'
import * as resistanceFighterModule from '/core3d/actor/derived/ww2/ResistanceFighter.js'
import * as sSSoldierModule from '/core3d/actor/derived/ww2/SSSoldier.js'
import * as soldierModule from '/core3d/actor/derived/ww2/Soldier.js'
import * as sovietPartisanModule from '/core3d/actor/derived/ww2/SovietPartisan.js'
import * as nikoletinaModule from '/core3d/actor/derived/ww2/nikoletinaLook.js'
import * as workerModule from '/core3d/actor/derived/ww2/Worker.js'
import * as prisonerModule from '/core3d/actor/derived/ww2/Prisoner.js'
import Posture from '/core/gameplay/bodies/characters/Posture.js'
import * as tankModule from '/core3d/actor/derived/Tank.js'
import * as hotchkissModule from '/core3d/actor/derived/Hotchkiss.js'

/** A character no game uses yet stays in the shared library, ready for one. */
const library = 'Zajednička biblioteka'
const kocaCamouflage = { ...kocaUniform, name: 'Maskirna bluza i braon pantalone, partizanska kapa' }
const savaClothes = { ...savaUniform, name: 'Vojnička bluza, tamne pantalone i partizanska kapa' }
const nikoletinaClothes = { ...partisanMixed, name: 'Maslinasta bluza, braon pantalone i partizanska kapa' }
const workerClothes = { ...partisanMixed, name: 'Svetla radnička košulja, maslinaste pantalone i braon kapa' }
const { italianLooks } = italianLooksModule
const { mountMetalPipe, pipeSwingModel, smoothPipeSwing } = workerPipeModule
const sutjeskaLook = { id: 'sutjeska', name: 'Sutjeska', uniform: kocaCamouflage, value: { dress: sutjeskaModule.default }, block: sutjeskaModule }
const sutjeskaPixelMaps = {
  '_1___Default': 'sutjeska-pixel-art/uniform.webp',
  Tex_0534_0_dds: 'sutjeska-pixel-art/face.webp',
  Tex_0532_0_dds: 'sutjeska-pixel-art/eyes.webp',
}
const pixelOutfitLook = (maps, { useMapColors = false, shape } = {}) => ({ id: 'pixel-art', name: 'Pixel art', value: { dress(mesh, textures) {
  shape?.(mesh)
  dressFighter(mesh, maps, textures)
  if (useMapColors) mesh.traverse(part => {
    if (!part.isMesh) return
    for (const material of [].concat(part.material))
      if (Object.hasOwn(maps, material.name)) material.color.setHex(0xffffff)
  })
  for (const file of Object.values(maps)) {
    const map = textures.get(file)
    if (!map) continue
    map.magFilter = NearestFilter
    map.minFilter = NearestMipmapLinearFilter
  }
} } })
const sutjeskaPixelLook = { ...pixelOutfitLook(sutjeskaPixelMaps), uniform: kocaCamouflage }
const kocaPortraitLook = {
  ...pixelOutfitLook({
    ...sutjeskaPixelMaps,
    Tex_0534_0_dds: 'sutjeska-pixel-art/face-koca-1943.webp',
    Tex_0532_0_dds: 'sutjeska-pixel-art/eyes-koca-1943.webp',
  }),
  id: 'portret-1943',
  name: 'Portret 1943',
  uniform: kocaCamouflage,
}
const savoPixelMaps = {
  'army.green': 'savo-pixel-art/uniform.webp',
  skin: 'savo-pixel-art/face.webp',
  brown: 'savo-pixel-art/hair-and-leather.webp',
  'navy.blue': 'savo-pixel-art/trousers.webp',
}
const savoPixelLook = { ...pixelOutfitLook(savoPixelMaps, { useMapColors: true, shape: shapeSavoBlouse }), uniform: { ...savaUniform, name: 'Maslinasta bluza, sivosmeđe pantalone i partizanska kapa' } }
const brownSavoPixel = pixelOutfitLook({
  ...savoPixelMaps, 'army.green': 'savo-pixel-art/uniform-brown.webp',
}, { useMapColors: true, shape: shapeSavoBlouse })
const brownSavoLook = {
  id: 'smedji-pixel-art', name: 'Braon · Berthier · Pixel art',
  uniform: { ...savaUniform, name: 'Braon bluza, sivosmeđe pantalone i partizanska kapa' },
  value: { ...variants.smedji, ...brownSavoPixel.value, outfit: { avocado: variants.smedji.outfit.avocado } },
}
const crniPixelLook = pixelOutfitLook({
  'mat_11-27373E00.jpg': 'worker-cap-star/pixel-art.webp',
  'mat_12-27374460.jpg': 'crni-pixel-art/face.webp',
  'mat_14-color_0.467440-0.467440-0.467440.jpg': 'crni-pixel-art/nape.webp',
  'mat_15-27374EA0.jpg': 'crni-pixel-art/shirt.webp',
  'mat_9-27375500.jpg': 'crni-pixel-art/trousers.webp',
})
const brkaPixelLook = pixelOutfitLook({
  'mat_11-27373E00.jpg': 'brka-pixel-art/cap.webp',
  'mat_12-27374460.jpg': 'brka-pixel-art/face.webp',
  'mat_14-color_0.467440-0.467440-0.467440.jpg': 'crni-pixel-art/nape.webp',
  'mat_15-27374EA0.jpg': 'brka-pixel-art/shirt.webp',
  'mat_9-27375500.jpg': 'brka-pixel-art/trousers.webp',
})
brkaPixelLook.uniform = { ...partisanMixed, name: 'Braon košulja, tamne pantalone i radnička kapa' }
const nikoletinaLook = { id: 'jugoslovenska', name: 'Jugosloven', value: { dress: sovietPartisanModule.description.dress },
  uniform: nikoletinaClothes, block: nikoletinaModule }
const nikoletinaPixelLook = { id: 'pixel-art', name: 'Pixel art', uniform: nikoletinaClothes, value: { dress: nikoletinaModule.dressNikoletinaPixelArt } }

/**
 * A story of a 3D character, with its model and weapon as its games have them. A 3D block needs its models loaded
 * before it is made. A character with a description is its body and model, with no controller, so a state it is set
 * to lasts until another is set; one without is still the earlier actor that the player leads.
 */
const character = (id, name, game, block, Character) => ({
  id, name, game, block, stage: Stage3D,
  create: async stage => {
    await requestModels(block.models, { parallelAnimations: true })
    if (block.description) {
      const { body, model } = makeCharacter(block.description)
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
  lookLabel: 'Oprema',
  looks: [
    { id: 'original', name: 'Goloruk', value: 'unarmed' },
    { id: 'cev', name: 'Cev', value: 'pipe', block: workerPipeModule, aliases: ['radnik-cev-3d'] },
  ],
  async create(stage, way, equipment) {
    return (await makeWorker(stage, equipment)).body
  },
}

/** The worker on the stage with his bare hands (`unarmed`) or a metal pipe (`pipe`), each with its own clips. */
async function makeWorker(stage, equipment) {
  if (equipment === 'unarmed') {
    await requestModels(workerModule.models, { parallelAnimations: true })
    const { body, model } = makeCharacter(workerModule.description)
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

/** The Italian soldiers of the Murge division by their portrait, named for their branch, gun and what sets them apart. */
const italianNames = [
  'Pešadijski strelac (torbice)', 'Pešadijski strelac (šinjel)', 'Pešadijski strelac (torba)', 'Pešadijski strelac (ćebe)',
  'Pešadijski mitraljezac (šinjel)', 'Pešadijski mitraljezac (torba)',
  'Mitraljeski puškomitraljezac (torbice)', 'Mitraljeski puškomitraljezac (ćebe)',
  'Mitraljeski puškomitraljezac (šinjel)', 'Mitraljeski puškomitraljezac (torba)',
]

/**
 * Gives `body` on the stage, shown by `model`, a hand with grenades of a `kind` of `grenades`, whose model is loaded,
 * which it throws as its special.
 */
function addGrenades(stage, body, model, kind) {
  const hand = new GrenadeHand(body, { kind: grenades[kind] })
  stage.add(hand, hand.grenade, new GrenadeModel(hand.grenade, { model: grenadeModels[kind] }),
    new GrenadeInHand(hand, model.mesh, grenadeModels[kind]))
}

function infantryStory(id, name, game, block, portraitNames = {}) {
  const uniform = block === partisanModule ? kocaUniform : block === partisanLowpolyModule ? savaUniform : partisanMixed
  const base = { ...character(id, name, [game, gameTitles('cannon')].join(', '), block), uniform }
  const source = block.description.model
  const choices = [
    ...Object.entries(variants).map(([id, value]) => ({ id, value, army: 'partisan' })),
    ...Object.entries(italianLooks).map(([id, value]) => ({ id, value, army: 'italian' })),
  ]
  const looks = choices
    .filter(({ value }) => value.model.file === source.file && value.model.prefix === source.prefix)
    .map(({ id, value, army }) => {
      if (army === 'italian') return { uniform: value.uniform, id: 'italian-' + id, name: value.name, value,
        aliases: ['italijanski-branilac-3d/' + id, ...(id === 'rifle' ? ['italijanski-branilac-3d'] : [])] }
      const oldStory = 'jablanica-' + ({ oker: 'vuna', brkovi: 'indigo' }[id] ?? id)
      const aliases = ['partizan-3d/' + id, 'saborci-jablanica/' + id, oldStory + '/' + id]
      if (oldStory === 'jablanica-' + id) aliases.push(oldStory)
      if (id === 'strelac') aliases.push('saborci-jablanica')
      return { id, name: value.name, value, uniform: { ...uniform, name: value.uniform.name }, aliases }
    })
  const story = {
    ...base, lookLabel: 'Varijacije',
    create: async(stage, way, look) => {
      // one who throws spoon grenades has them here (owner, 2026-11-30)
      const { grenadier } = block
      await requestModels([...block.models, ...looks.map(({ value }) => value.weapon.model),
        ...grenadier ? [grenadier.model, grenadeModels.spoon] : []], { parallelAnimations: true })
      const { body, model } = makeCharacter({ ...grenadier ?? block.description, dress: undefined })
      if (grenadier) addGrenades(stage, body, model, 'spoon')
      stage.add(body, model)
      if ('crouched' in body) await fallFromCrouch(body, model)
      const infantry = enableInfantryLooks(stage, model)
      // only the Italians of Jablanica surrender in a game (owner, 2026-11-29)
      if (!Object.values(italianLooks).includes(look)) {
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
    },
  }
  const baseLook = block === sovietPartisanModule ? nikoletinaLook
    : { id: 'original', name: block === partisanLowpolyModule ? 'Osnovna' : 'Maskirna',
      uniform: block === partisanLowpolyModule ? savaClothes : block === partisanModule
        ? { ...kocaUniform, name: 'Maskirno odelo i partizanska kapa' } : workerClothes }
  const original = { ...story, looks: [baseLook] }
  const identities = new Map()
  // Old links use the first equipment variant of each combat role as the story ID.
  const oldRoleIds = new Map()
  for (const look of looks) {
    const italian = look.id.startsWith('italian-')
    const { portrait, weapon } = look.value
    const army = italian ? 'Italijani' : 'Partizani'
    const oldRole = `${army}/${weapon === infantryWeapons.mg ? 'mg' : weapon === infantryWeapons.mp40 ? 'mp40' : 'rifle'}`
    if (!oldRoleIds.has(oldRole)) {
      const oldId = `${id}-${look.id}`
      oldRoleIds.set(oldRole, oldId)
      look.aliases.push(oldId)
    }
    look.aliases.push(`${id}/${look.id}`, `${oldRoleIds.get(oldRole)}/${look.id}`)

    if (portrait === undefined) {
      original.looks.push(look)
      continue
    }
    const identity = `${army}/${portrait}`
    if (!identities.has(identity)) identities.set(identity, {
      ...story, id: `${id}-${italian ? `italian-vojnik-${portrait + 1}` : 's-brkovima'}`,
      name: italian ? italianNames[portrait] : portraitNames[portrait],
      uniform: look.uniform, looks: [],
    })
    identities.get(identity).looks.push(look)
  }
  original.looks.sort((a, b) => Number(b.id === 'strelac') - Number(a.id === 'strelac'))
  if (block === partisanModule) original.looks.unshift(sutjeskaPixelLook, kocaPortraitLook, sutjeskaLook)
  if (block === partisanLowpolyModule) {
    original.looks.unshift(savoPixelLook)
    original.looks.splice(original.looks.findIndex(look => look.id === 'smedji') + 1, 0, brownSavoLook)
  }
  if (block === sovietPartisanModule) original.looks.unshift(nikoletinaPixelLook)
  for (const look of original.looks) if (!Object.hasOwn(look, 'uniform')) look.uniform = uniform
  return [original, ...identities.values()]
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
    if (part.isMesh) parts.push({ part, material: part.material, geometry: part.geometry })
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
    if (look?.weapon) {
      dressFighter(mesh, look.outfit, textures, look.hatColor)
      if (look === variants.strelac) sutjeskaModule.enlargePartisanCapBadge(mesh)
      equipment = look.equip?.(mesh)
    }
    anim.hold(look?.weapon?.model ?? originalWeapon)
    optimizeGeometry(mesh)
  }
  stage.session.scope.add(() => textures.forEach(texture => texture.dispose()))
  return {
    unarm() {
      anim.hold(null)
    },
  }
}

const machineGunner = character('nemacki-mitraljezac-3d', 'SS mitraljezac', gameTitles('fps-airport', 'crveni-krst'), germanMachineGunnerModule)
const machineGunnerMG34 = character('nemacki-mitraljezac-mg34-3d', 'SS mitraljezac', gameTitles('3d-tank'), germanMachineGunnerMG34Module)
const heavyPixelMaps = Object.fromEntries([
  ['3359EFA0', 'face', [6]],
  ['3754B440', 'trousers', [3, 10, 18]],
  ['278A34A0', 'eyes', [15]],
  ['3359AD00', 'canvas-bag', [2]],
  ['37547580', 'tunic', [4, 17, 22]],
  ['278A3DA0', 'helmet', [5, 11, 13]],
].flatMap(([source, map, slots]) => slots.map(slot =>
  [`mat_${slot}-${source}.jpg`, `german-heavy-pixel-art/${map}.webp`])))
const pixelMachineGunner = maps => ({
  async create(stage) {
    await requestModels(germanMachineGunnerModule.models, { parallelAnimations: true })
    const { body, model } = makeCharacter(germanMachineGunnerModule.description)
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
    stage.add(body, model)
    return body
  },
})
const germanRifleman = {
  ...character('nemacki-vojnik-3d', 'Pešadijski strelac', gameTitles('drvar', '3d-tank', 'fps-airport', 'crveni-krst'), germanSoldierModule),
  looks: [
    { id: 'original', name: 'Osnovna' },
    { id: 'pixel-art', name: 'Pixel art', value: true, uniform: kraljevoInfantry,
      aliases: ['drugi-svetski-rat-3d/nemacki-vojnik-3d/poljska-pixel-art'] },
  ],
  // he throws a stick grenade as his special, so it is tried here before a game hands him one (owner, 2026-11-29)
  async create(stage, way, pixelArt) {
    const { grenadier, grenadierModel, models } = germanSoldierModule
    await requestModels([grenadierModel, ...models.filter(model => model !== germanSoldierModule.meshModel), grenadeModels.stick],
      { parallelAnimations: true })
    const { body, model } = makeCharacter(grenadier)
    addGrenades(stage, body, model, 'stick')
    const skin = model.mesh.getObjectByProperty('isSkinnedMesh', true)
    const original = skin.material
    let pixel
    stage.setLook = enabled => {
      if (enabled && !pixel) {
        pixel = original.clone()
        pixel.map = outfitTexture('german-soldier-pixel-art/uniform.webp', original.map, new Map())
        pixel.map.magFilter = NearestFilter
        pixel.map.minFilter = NearestMipmapLinearFilter
        stage.session.scope.add(() => {
          pixel.map.dispose()
          pixel.dispose()
        })
      }
      skin.material = enabled ? pixel : original
    }
    stage.setLook(pixelArt)
    stage.add(body, model)
    return body
  },
}
const flameThrower = character('nemacki-bacac-plamena-3d', 'SS bacač plamena · crna uniforma', gameTitles('crveni-krst'), germanFlameThrowerModule)
const germanHeavyInfantry = {
  ...machineGunner, lookLabel: 'Oprema',
  looks: [
    { id: 'pixel-art-drugo-lice', name: 'Crna SS uniforma · MG 42 · Pixel art · Drugo lice', value: pixelMachineGunner({
      ...heavyPixelMaps,
      'mat_6-3359EFA0.jpg': 'german-heavy-pixel-art/face-new-identity.webp',
      'mat_15-278A34A0.jpg': 'german-heavy-pixel-art/eyes-new-identity.webp',
    }) },
    { id: 'mitraljez', name: 'Crna SS uniforma · MG 42', value: machineGunner },
    { id: 'mg34', name: 'Crna SS uniforma · MG 34', value: machineGunnerMG34, block: germanMachineGunnerMG34Module },
    { id: 'pixel-art', name: 'Crna SS uniforma · MG 42 · Pixel art', value: pixelMachineGunner(heavyPixelMaps) },
    { id: 'bacac-plamena', name: flameThrower.name, value: flameThrower, block: flameThrower.block, aliases: [flameThrower.id] },

  ],
  create(stage, way, equipment) {
    return equipment.create(stage, way)
  },
}

const [resistanceFighter, ...resistanceIdentities] = infantryStory(
  'borac-pokreta-otpora-3d', 'Radnik', 'Liberated City', resistanceFighterModule,
  { moustache: 'Brka' },
)
const brka = resistanceIdentities.find(({ id }) => id.endsWith('-s-brkovima'))
/** The camp's prisoner `prisonerModule.prisonerLooks[index]`, a variation of a worker, as in his level. */
const prisonerLook = index => {
  const { name } = prisonerModule.prisonerLooks[index]
  const id = `logoras-${name.toLowerCase()}`
  return { id, uniform: null, name: `Logoraš ${name}`, value: { prisoner: index }, block: prisonerModule, aliases: [id] }
}

/** What a worker of the resistance can hold, whatever he wears; the rifle is the one his story gives him. */
const workerWeapons = [
  { id: 'puska', name: 'Puška', value: 'rifle', firearm: 'mauserM24' },
  { id: 'goloruk', name: 'Goloruk', value: 'unarmed', aliases: ['radnik-3d/original'] },
  { id: 'cev', name: 'Cev', value: 'pipe', block: workerPipeModule, aliases: ['radnik-3d/cev', 'radnik-cev-3d'] },
  { id: 'mp40', name: 'MP40', value: 'mp40', firearm: 'mp40' },
]

/**
 * A worker of the resistance in `outfit`, his clothes or who he is, holding `weapon`; `rifleOf(clothes)` is the rifle
 * he holds in those clothes, or none for the model's own. A prisoner with his pipe is the man of his level.
 */
async function createWorker(stage, way, outfit, weapon, rifleOf) {
  if (outfit.prisoner !== undefined && weapon === 'pipe') return createPrisoner(stage, outfit.prisoner)
  const clothes = outfit.prisoner !== undefined ? { outfit: prisonerModule.prisonerLooks[outfit.prisoner].outfit } : outfit
  if (weapon === 'unarmed' || weapon === 'pipe') {
    const { body, view } = await makeWorker(stage, weapon)
    const textures = new Map()
    stage.session.scope.add(() => textures.forEach(texture => texture.dispose()))
    clothes.dress?.(view.mesh, textures)
    dressFighter(view.mesh, clothes.outfit, textures, clothes.hatColor)
    return body
  }
  const gun = weapon === 'mp40' ? variants.sivi.weapon : rifleOf(clothes)
  const held = gun ? { outfit: clothes.outfit ?? {}, weapon: gun } : {}
  const body = await resistanceFighter.create(stage, way, { ...clothes, ...held })
  // the clips of bare hands, the pipe and a rifle differ, so another choice makes him anew
  delete stage.setLook
  return body
}

/** A look of the infantry as clothes alone, named for them, as the weapon is chosen apart. */
const clothesOf = (look, name) => {
  const { outfit, hatColor, equip, dress } = look.value
  return { ...look, name, value: { outfit, hatColor, equip, dress } }
}

/** Brka, a man of his own, in his clothes and as the camp's prisoner Petar, with any of the worker's weapons. */
Object.assign(brka, {
  looks: [
    clothesOf(brka.looks.find(({ id }) => id === 'indigo'), 'Plava košulja'),
    clothesOf(brka.looks.find(({ id }) => id === 'brkovi'), 'Siva kapa'),
    clothesOf(brkaPixelLook, 'Pixel art'),
    // Petar of the camp, a man of his own
    { ...prisonerLook(1), name: 'Logoraš' },
  ],
  weapons: workerWeapons,
  create: (stage, way, outfit = {}, weapon = outfit.prisoner === undefined ? 'rifle' : 'pipe') =>
    createWorker(stage, way, outfit, weapon, () => variants.brkovi.weapon),
})
/** The worker's outfits from the infantry looks of his model, named for the clothes alone, as the weapon is chosen apart. */
const workerOutfits = { vuna: 'Vunena košulja', sivi: 'Siva košulja', oker: 'Oker košulja' }
/**
 * The worker of the resistance: his variations are his clothes and who he is, as the camp's prisoners Ilija and Jovan
 * in theirs; his weapons, bare hands, the pipe, a rifle or an MP40, go with every one of them.
 */
const workerFighter = {
  ...worker, name: resistanceFighter.name, game: resistanceFighter.game,
  catalogGroup: resistanceFighter.catalogGroup, lookLabel: 'Varijacije',
  looks: [
    { id: 'osnovna', name: 'Osnovna', value: {}, block: resistanceFighter.block,
      uniform: workerClothes,
      aliases: ['radnik-3d/puska', resistanceFighter.id, `${resistanceFighter.id}/original`] },
    ...resistanceFighter.looks.slice(1).map(look => clothesOf(look, workerOutfits[look.id] ?? look.name)),
    { ...crniPixelLook, uniform: workerClothes, block: resistanceFighter.block },
    prisonerLook(0), prisonerLook(2),
  ],
  weapons: workerWeapons,
  // a prisoner comes with his pipe, as in his level
  create: (stage, way, outfit = {}, weapon = outfit.prisoner === undefined ? 'rifle' : 'pipe') =>
    createWorker(stage, way, outfit, weapon, clothes => clothes.outfit ? variants.vuna.weapon : null),
}

/** The crouched poses the buttons put a prisoner in. */
const crouchedPoses = { crouch: 'crouchIdle', rest: 'crouchRest', peek: 'crouchPeek' }

/**
 * The men who break out of the camp, a story each: as in their level, each crouches down and gets up through his
 * recorded movement, rests or peers round a corner in a crouch, swings his pipe only once he stands, and wounded
 * stands bent over his wound.
 */
/** One of the camp's prisoners, `prisonerModule.prisonerLooks[index]`, on the stage as in his level. */
async function createPrisoner(stage, index) {
  const { height } = prisonerModule.prisonerLooks[index]
  await requestModels(prisonerModule.models, { parallelAnimations: true })
  const body = new Character({ crouch: true, size: { height, length: .4, width: .4 } })
  const model = new prisonerModule.default(body, { index, textures: new Map() })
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
  skin: 'cetnik-strelac-pixel-art/face.webp',
  brown: 'cetnik-strelac-pixel-art/hair-beard.webp',
  'brown.uniform': 'cetnik-strelac-pixel-art/blouse.webp',
  'khaki.trousers': 'cetnik-strelac-pixel-art/trousers.webp',
  lips: 'cetnik-strelac-pixel-art/lips.webp',
}
const chetnikPixelLook = pixelOutfitLook(chetnikPixelMaps, { useMapColors: true })
const chetnikRifleman = {
  ...character('cetnik-strelac-3d', 'Strelac (šubara)', gameTitles('3d-tank'), chetnikModule), uniform: { ...chetnikMixed, name: 'Braon vojnička bluza, kaki pantalone i šubara' },
  looks: [{ id: 'original', name: 'Osnovna' }, chetnikPixelLook],
  async create(stage, way, look) {
    await requestModels(chetnikModule.models, { parallelAnimations: true })
    const { body, model } = makeCharacter(chetnikModule.description)
    const parts = model.mesh.getObjectsByProperty('isSkinnedMesh', true)
    const originals = parts.map(part => part.material)
    let dressed
    stage.setLook = candidate => {
      if (candidate && !dressed) {
        const textures = new Map()
        candidate.dress(model.mesh, textures)
        dressed = parts.map(part => part.material)
        stage.session.scope.add(() => {
          textures.forEach(texture => texture.dispose())
          parts.forEach((part, i) => dressed[i].forEach((material, j) => {
            if (material !== originals[i][j]) material.dispose()
          }))
        })
      }
      const materials = candidate ? dressed : originals
      parts.forEach((part, i) => {
        part.material = materials[i]
      })
    }
    stage.setLook(look)
    stage.add(body, model)
    return body
  },
}

export const ww2 = [
  germanHeavyInfantry,
  germanRifleman,
  { ...character('nacisticki-agent-3d', 'SD agent', library, naziAgentModule) },
  { ...character('nacisticki-oficir-3d', 'SS oficir', gameTitles('3d-tank', 'fps-airport'), naziOfficerModule) },
  infantryStory('partizan-3d', 'Koča', 'Liberated City, Spomenici', partisanModule),
  infantryStory('partizan-jednostavan-model-3d', 'Sava', 'Liberated City', partisanLowpolyModule),
  workerFighter,
  ...resistanceIdentities,
  { ...character('ss-vojnik-3d', 'SS strelac', gameTitles('3d-tank', 'fps-airport'), sSSoldierModule) },
  // the bare model belongs to no known army (owner, 2026-11-29); only the Italians dressed on it are shown
  ...infantryStory('vojnik-3d', 'Vojnik', library, soldierModule).slice(1),
  infantryStory('sovjetski-partizan-3d', 'Nikoletina', 'Liberated City', sovietPartisanModule),
  chetnikRifleman,
  {
    ...character('cetnik-subara-3d', 'Mitraljezac', gameTitles('3d-tank'), subaraModule), uniform: { ...chetnikMixed, name: 'Maslinasta bluza, braon pantalone i crna šubara s kokardom' },
    looks: [
      { id: 'original', name: 'Osnovna' },
      { id: 'pixel-art', name: 'Pixel art', value: true },
    ],
    async create(stage, way, pixelArt) {
      await requestModels(subaraModule.models, { parallelAnimations: true })
      const { body, model } = makeCharacter({ ...subaraModule.description, dress: undefined })
      stage.setLook = subaraModule.subaraLooks(model.mesh, stage.session.scope)
      stage.setLook(pixelArt)
      stage.add(body, model)
      return body
    },
  },
].flat()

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

function tankStory(id, name, game, module, { aimBarrel = false } = {}) {
  const story = character(id, name, game, module)
  return {
    ...story, catalogGroup: ['Vozila'],
    async create(stage) {
      await requestModels(module.models)
      const { body, model } = makeCharacter(module.description, { wreckState: true })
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

export const vehicles = [
  tankStory('tenk-3d', 'Renault FT', 'FPS Airport', tankModule),
  tankStory('hotchkiss-h35-3d', 'Hotchkiss H35', 'Siege of Kraljevo', hotchkissModule, { aimBarrel: true }),
]
