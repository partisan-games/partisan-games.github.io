import CoverPlaces from '/core/gameplay/controllers/CoverPlaces.js'
import SoldierGroup from '/core/gameplay/controllers/SoldierGroup.js'
import { grenadier } from '/core/gameplay/controllers/Grenadier.js'
import GrenadeHand, { grenades } from '/core/gameplay/bodies/characters/GrenadeHand.js'
import blast from '/core/gameplay/blast.js'
import { hits } from '/core/gameplay/durability.js'
import GrenadeModel, { grenadeModels } from '/core3d/actor/GrenadeModel.js'
import GrenadeInHand from '/core3d/actor/characters/GrenadeInHand.js'
import * as THREE from 'three'
import config, { assets, isTouchScreen } from '/config.js'
import Scene3D from '/core/Scene3D.js'
import { hemLight, dirLight } from '/core3d/light.js'
import { morning } from '/core3d/morning.js'
import { fpsControls } from '/ui/Controls.js'
import { fpsTouchButtons } from '/scenes/fpsTouchButtons.js'
import { currentStyleClasses } from '/ui/styles.js'
import Input from '/core/io/Input.js'
import { inputLayouts } from '/core/io/inputLayouts.js'
import { icons } from '/core/io/icons.js'
import optionalEffect from '/core/io/optionalEffect.js'
import Character, { character, manSize } from '/core/gameplay/bodies/characters/Character.js'
import Parachutist from '/core/gameplay/bodies/characters/Parachutist.js'
import Transport from '/core/gameplay/bodies/aircraft/Transport.js'
import Firearm, { firearmOf } from '/core/gameplay/Firearm.js'
import TriggerKeys from '/core/gameplay/controllers/TriggerKeys.js'
import ParatrooperAI from './ParatrooperAI.js'
import landedSoldier from './landing.js'
import buildTown, { models as townHouseModels, roads } from './town.js'
import { createCave, createTerrain, createUnac, craterPlots, craters, groundAt, riverBanks } from './terrain.js'
import { formationFor, reliefAt, waves, wind } from './assault.js'
import placeWarTraces, { models as warTraceModels } from './warTraces.js'
import { openingPost, placeRuins, placeTrees, ridgeTrees, treeModels } from './scenery.js'
import Streets from '/core/gameplay/Streets.js'
import ReliefColumn, { columnDepth } from './ReliefColumn.js'
import WeaponView from '/core3d/actor/WeaponView.js'
import { keys } from '/core/io/keys.js'
import Defender, { standingEye } from '/core/gameplay/controllers/Defender.js'
import { yardCrouch } from './yardCover.js'
import WalkKeys from '/core/gameplay/controllers/WalkKeys.js'
import { rayBoxEntry } from '/core/collision/ray.js'
import { createPlayerBox } from '/core3d/geometry/index.js'
import { loadedModel, requestModel, requestModels } from '/core3d/assets/models.js'
import { loadPixelArt } from '/core3d/assets/pixelArt.js'
import { Smoke } from '/core3d/Particles.js'
import { createRockPile, rockMaterial } from '/core3d/geometry/rocks.js'
import mergeParts from '/core3d/geometry/mergeParts.js'
import { createStoneWall, stoneWallMaterial } from '/core3d/geometry/stoneWall.js'
import { createTexture } from '/core3d/helpers.js'
import CharacterModel from '/core3d/actor/characters/CharacterModel.js'
import makeCharacter from '/core3d/actor/characters/makeCharacter.js'
import MouseLook from '/core3d/actor/characters/MouseLook.js'
import TouchLook from '/core3d/actor/characters/TouchLook.js'
import FirstPersonView from '/core3d/actor/characters/FirstPersonView.js'
import ParachutistSprite, { parachutistArt, parachuteCollapseArt, parachutistLandingArt } from '/core3d/actor/soldiers/ParachutistSprite.js'
import CoverSoldierModel, { coverSoldiers as regularCoverSoldiers, modelsOf as coverModelsOf } from '/core3d/actor/soldiers/CoverSoldierModel.js'
import { meshModel as lowpolyGerman } from '/core3d/actor/derived/ww2/GermanLowpoly.js'
import Ju52, { ju52LowpolyModel } from '/core3d/actor/aircraft/Ju52.js'
import Corpses from '/core3d/actor/Corpses.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'
import { description as sovietPartisan } from '/core3d/actor/derived/ww2/SovietPartisan.js'
import { description as resistanceFighter } from '/core3d/actor/derived/ww2/ResistanceFighter.js'
import { firstPersonArms, popVlado } from '/core3d/actor/derived/ww2/PopVlado.js'
import { figureOf, lookBook, faceSequence } from '/core3d/actor/looks/lookBook.js'
import { gunSounds, playGunfire } from '/core/actor/gunSounds.js'
import Sound from '/core/io/audio/SoundSource.js'
import { audioPoint } from '/core/io/audio/audio3d.js'
import { mp40 } from '/core3d/actor/weaponModels.js'
import { pictureChoiceScreen } from '/ui/UI.js'

/**
 * The German rifleman in his field uniform and his camouflage smock by turns, each with the next of his faces of the look
 * book, so the paratroopers are of two kinds and no two neighbours look alike (owner: two or three enemies, 2026-12-19).
 */
const riflemanFaces = lookBook.germanLowpoly.options.find(({ id }) => id === 'face').choices.map(({ id }) => id)
export const riflemanDresses = Array.from({ length: 2 * riflemanFaces.length }, (_, i) =>
  figureOf('germanLowpoly', ['feldgrau', 'maskirna'][i % 2], { face: riflemanFaces[i % riflemanFaces.length] }).dress)
const coverSoldiers = { german: { ...regularCoverSoldiers.german,
  model: { ...regularCoverSoldiers.german.model, file: lowpolyGerman.file,
    forearmTwist: lowpolyGerman.forearmTwist, ownPictures: lowpolyGerman.ownPictures },
  dress: figureOf('germanLowpoly').dress } }
const coverSoldierModels = coverModelsOf(coverSoldiers.german)
import { danica, wornModels } from '/core3d/actor/derived/ww2/PartisanWomen.js'
import withClips, { modelsOf } from '/core3d/actor/characters/withClips.js'
import { learnClip, requestClip } from '/core3d/actor/characters/laterClips.js'
import Church, { models as churchModels } from '/core3d/actor/buildings/Church.js'
import Sandbags, { models as sandbagsModels } from '/core3d/actor/buildings/Sandbags.js'
import { models as drvarPropModels } from '/core3d/actor/buildings/DrvarProp.js'
import { texts } from '/scenes/texts.js'
import { uiTexts } from '/ui/texts.js'
import fpsControlChoice from '/scenes/fpsControlChoice.js'

const messages = texts.drvar

/**
 * The stronghold "Moskva": the churchyard, `length` metres along x and `width` along z, walled round with old stone,
 * `wall` high and thick, with a `gate` metres wide in its west side, barred with sandbags. The partisans hold it close behind the wall,
 * `inside` metres from its middle, each looking out over it the way of his `yaw`: the player at the east wall, the
 * machine gunner beside him, the others along the other sides.
 */
const yard = { length: 24, width: 20, wall: { height: 1.1, thickness: .6 }, gate: 3, inside: .55 }

const reliefStart = -31
const westApproach = { min: { x: reliefStart - columnDepth - 1, z: -3 }, max: { x: -13, z: 3 } }
const reliefLine = -18

/**
 * The rubble heaps of the bombed town the paratroopers run to: `count` of them, `width` and `height` metres between
 * the least and the most, from `near` to `far` metres around the stronghold. One farther than `reach` from where a
 * paratrooper lands is no cover for him; behind one he stands `behind` metres beyond it.
 */
const covers = { count: 26, width: [2, 4], height: [1, 1.6], near: 20, far: 75, reach: 40, behind: 1 }
/** The metres a German on foot fires from: farther off he is a speck on the screen, so he comes closer first. */
const fireRange = 50
const stronghold = { x: 0, z: 0 }
const firingRings = [covers.near, 30, 40]
const positionsPerRing = 24
/**
 * Seconds between two throws, time to react even when several drops reach the yard together: 12 since the bot won 15
 * games of 20 at 22 (owner, 2026-12-18).
 */
const grenadePause = 12
/** The height a man up from cover sees and is seen from, in metres. */
const eyeHeight = 1.5
const strikeHeight = .82
const comradeInset = yard.inside + .75
/**
 * A partisan's gun by its `weaponStatistics` key, at its real rate, magazine and range in the yard's true metres (300
 * where the table has no range), each hit dealing the damage of its type of gun.
 */
const drvarGun = key => firearmOf(key, { reach: 300 })

const mauser = { firearm: resistanceFighter.firearm, model: resistanceFighter.twoHandedWeapon }
const submachineGun = { firearm: mp40.firearm, model: mp40, shortHold: true }
const machineGun = { firearm: sovietPartisan.firearm, model: sovietPartisan.twoHandedWeapon }
const startingWeapons = [mauser, submachineGun]

/**
 * `objects` that never move, as the rubble heaps and the strewn barrels, one mesh for each material within each square
 * of `square` metres, so the camera and the sun skip the squares out of view.
 */
const mergedInSquares = (objects, square = 30) => [...Map.groupBy(objects, ({ position: { x, z } }) =>
  `${Math.round(x / square)} ${Math.round(z / square)}`).values()].map(group => mergeParts(new THREE.Group().add(...group)))

/** A house or the church as a box a shot can strike, from the ground it covers and its `height`. */
const blockOf = ({ min, max, height, base = 0 }) => ({ x: (min.x + max.x) / 2, y: base + height / 2, z: (min.z + max.z) / 2,
  size: { length: max.x - min.x, height, width: max.z - min.z } })

/**
 * The clips the yard's defenders play from the start: none of them walks or throws grenades.
 * They are hit and fall only once a German fights on foot, so those clips load after the start, with him (owner).
 */
const yardClips = ['idle', 'run', 'attack', 'crouch', 'crouchAttack']
export const clipsOnFoot = ['hit', 'dead']
/** Each figure of the yard's men, with only the clips it plays from the start. */
// two men's bodies and one woman's (owner, 2026-12-19)
const inYard = new Map([sovietPartisan, resistanceFighter, danica.description]
  .map(figure => [figure, withClips(figure, yardClips)]))
const yardFigure = figure => inYard.get(figure)
const yardFigures = [...inYard.values()]
const yardWomen = [danica]
const playerFigure = withClips({ ...popVlado.description, model: firstPersonArms.model }, []).model

const yardFace = faceSequence()
const reliefLeaders = [
  { figure: yardFigure(resistanceFighter), look: yardFace('worker', 'zelenkasti') },
  { figure: yardFigure(resistanceFighter), look: yardFace('worker', 'teget') },
  { figure: yardFigure(resistanceFighter), look: yardFace('worker', 'smedja') },
]

export const yardDefenders = [
  // his machine gun, aimed as he crouches, reaches so much further ahead, short of the wall
  { figure: yardFigure(sovietPartisan), look: yardFace('nikoletina'), post: { x: 1, z: -.4, yaw: 0, inset: comradeInset + .4 } },
  { ...reliefLeaders[0], post: { x: 0, z: -1, yaw: Math.PI / 2 } },
  { ...reliefLeaders[1], post: { x: 0, z: 1, yaw: -Math.PI / 2 } },
  { ...reliefLeaders[2], post: { x: -1, z: .4, yaw: Math.PI } },
  // two of the first seven are women (owner, 2026-12-02)
  // a woman's rifle reaches a little further ahead than a man's, so she kneels a little further from the wall
  { figure: yardFigure(danica.description), look: yardFace('danica', 'braon-pantalone'), post: { x: 1, z: .68, yaw: 0, inset: comradeInset + .1 } },
  { figure: yardFigure(resistanceFighter), look: yardFace('worker', 'plava'), post: { x: .66, z: -1, yaw: Math.PI / 2 } },
  { figure: yardFigure(danica.description), look: yardFace('danica', 'braon-pantalone'), post: { x: -1, z: -.62, yaw: Math.PI, inset: comradeInset + .1 } },
  // three more hold the yard, so an average player outlasts the assault (owner, 2026-12-14)
  { figure: yardFigure(resistanceFighter), look: yardFace('worker', 'zelenkasti'), post: { x: .66, z: 1, yaw: -Math.PI / 2 } },
  { figure: yardFigure(resistanceFighter), look: yardFace('worker', 'teget'), post: { x: -.66, z: -1, yaw: Math.PI / 2 } },
  { figure: yardFigure(resistanceFighter), look: yardFace('worker', 'ciglasti'), post: { x: -.66, z: 1, yaw: -Math.PI / 2 } },
]

/**
 * Where a post `{ x, z }` given in shares of the yard's half sides stands: `x` 1 is a pace inside the east wall, `z` 1
 * inside the south one, and between them along the wall.
 */
const postAt = ({ x, z }, inset = yard.inside) => ({
  x: x * (yard.length / 2 - inset),
  z: z * (yard.width / 2 - inset),
})

export default class DrvarScene extends Scene3D {
  constructor() {
    super({ usePointerLock: true, controlKeys: { ...fpsControls, [keys.crouch.label]: uiTexts.controls.sneak },
      goal: messages.goal, reportText: messages.report, controlModeChoice: fpsControlChoice(),
      customStartScreen: classes => pictureChoiceScreen(classes, {
        title: messages.weaponChoice, goal: messages.goal, layout: 'tank-select',
        controlModeChoice: this.controlModeChoice && { ...this.controlModeChoice, default: this.controlMode },
        choices: startingWeapons.map(({ firearm }) => ({
          id: firearm, name: messages.weapons[firearm], image: `${assets.images}scenes/drvar/${firearm}.webp`,
        })),
      }),
    })
  }

  handleClick({ target }) {
    if (this.ui.screen === 'start' && target.matches?.('#start-screen input[type="image"]')
      && startingWeapons.some(({ firearm }) => firearm === target.id)) this.play(target.id)
  }

  async prepare(choice) {
    const weapon = startingWeapons.find(({ firearm }) => firearm === choice) ?? mauser
    if (weapon === this.weapon) return
    await requestModels([weapon.model])
    if (this.session.active) this.equipWeapon(weapon)
  }

  takeReplayAssets() {
    return this.takeReplayMeshes(this.landscape, this.landscape)
  }

  async init(retained) {
    const pictures = [parachutistArt.picture, parachuteCollapseArt.picture, parachutistLandingArt.picture]
    const [textures, , aimClip] = await Promise.all([
      Promise.all(pictures.map(loadPixelArt)).then(loaded => new Map(pictures.map((src, i) => [src, loaded[i]]))),
      // what the Germans on foot bring loads after it (`loadOnFoot`)
      requestModels([...modelsOf(yardFigures), ...wornModels(yardWomen), ...churchModels, ...sandbagsModels, ju52LowpolyModel, ...townHouseModels, ...warTraceModels,
        ...drvarPropModels, ...treeModels, grenadeModels.spoon]),
      requestModel(playerFigure).then(() => requestClip(playerFigure, 'Rifle Aiming Idle')),
    ])
    // a newer start ended this scene while its pictures loaded: they are its alone, so it frees them
    if (!this.session.active) return textures.forEach(texture => texture.dispose())
    this.textures = textures
    this.backgroundColor = morning.haze
    this.scene.fog = new THREE.Fog(morning.haze, 62, 315)
    hemLight({ ...morning.hemisphere, scene: this.scene })
    const shadowFocus = new THREE.Object3D()
    shadowFocus.position.set(13, 0, 0)
    this.scene.add(shadowFocus)
    // shadows over the yard and the near ground before it, where they are seen (owner); farther off none are drawn
    const sun = dirLight({ scene: this.scene, target: shadowFocus, pos: [-33, 47, 42],
      ...morning.sun, area: 25, mapSize: 1024 })
    sun.shadow.normalBias = .035
    sun.shadow.bias = -.00022
    sun.shadow.camera.far = 175
    sun.shadow.camera.updateProjectionMatrix()
    this.rock = rockMaterial(createTexture({ file: 'pixel-art/terrain/rocks.webp' }))
    this.landscape = retained ?? [createMorningSky(), createTerrain(), ...createUnac(), createCave(), createPanorama()]
    this.addMesh(...this.landscape)
    const distantTrees = ridgeTrees()
    this.addMesh(...distantTrees)
    this.session.scope.add(() => distantTrees.forEach(mesh => mesh.dispose()))
    const ruins = placeRuins()
    const ruinFootprints = ruins.map(({ footprint }) => footprint)
    const town = buildTown(undefined, ruinFootprints)
    this.addMesh(...town.houses.map(house => house.mesh), ...town.ground)
    this.addMesh(...ruins.map(({ mesh }) => mesh))
    const { length, width, wall } = yard
    const yardBlock = { min: { x: -(length + wall.thickness) / 2, z: -(width + wall.thickness) / 2 },
      max: { x: (length + wall.thickness) / 2, z: (width + wall.thickness) / 2 } }
    this.enemies = []
    /** The enemies a shot can hit now: the living, and of those behind cover only the ones up to fire. */
    this.targets = []
    const walls = this.buildYardWall()
    const church = new Church()
    church.mesh.rotation.y = Math.PI / 2
    this.addMesh(church.mesh)
    const churchBox = new THREE.Box3().setFromObject(church.mesh, true)
    const occupied = [...town.footprints, ...ruinFootprints]
    const trees = placeTrees([yardBlock, riverBanks, ...roads, ...occupied], churchBox)
    const yardTrunks = trees.filter(tree => tree.inside).map(({ footprint }) => footprint)
    const outdoorTrunks = trees.filter(tree => !tree.inside).map(({ footprint }) => footprint)
    const traces = placeWarTraces([yardBlock, riverBanks, westApproach, ...craterPlots, ...occupied, ...outdoorTrunks], undefined, groundAt)
    this.addMesh(...trees.map(({ mesh }) => mesh), ...traces.meshes.filter(mesh => mesh.isMesh),
      ...mergedInSquares(traces.meshes.filter(mesh => !mesh.isMesh)))
    this.addBombSmoke(traces.fires)
    this.footprints = [...occupied, ...outdoorTrunks]
    const churchFootprint = { min: churchBox.min, max: churchBox.max, height: churchBox.max.y }
    // Use wall surfaces for the yard and ruined houses so shots follow visible gaps and changes in height.
    this.shotBlocks = [...town.footprints, ...outdoorTrunks, ...yardTrunks, churchFootprint].map(blockOf)
    this.surfaceBlocks = [...ruins.map(({ mesh, footprint }) => ({ mesh, box: blockOf(footprint) })),
      ...walls.map(mesh => {
        const { min, max } = new THREE.Box3().setFromObject(mesh, true)
        return { mesh, box: blockOf({ min, max, base: min.y, height: max.y - min.y }) }
      })]
    this.ruinRay = new THREE.Raycaster()
    this.coverSpots = this.placeCovers()
    this.openSpots = this.openFiringPositions()
    this.firingPlaces = new CoverPlaces()
    this.groundGroup = new SoldierGroup()
    this.landedControllers = new Map()
    this.session.scope.add(() => {
      for (const controller of this.landedControllers.values()) controller.end()
      this.landedControllers.clear()
    })
    /** The ways of the Germans on foot round the houses and the churchyard. */
    this.streets = new Streets([...this.footprints, yardBlock])
    this.placePlayer(churchBox, yardTrunks, aimClip)
    this.outfits = new Map()
    /** The yard's men, each `{ body, model }`, who learn to be hit and fall as their clips come. */
    this.fallers = []
    this.onFoot = null
    this.loadOnFoot()
    this.comrades = yardDefenders.map(defender => this.placeComrade(defender.post, defender))
    this.reliefColumn = new ReliefColumn(yardFigure(resistanceFighter), figureOf('worker', 'smedja', { face: 'brka' }), this.outfits)
    this.addMesh(this.reliefColumn.mesh)
    this.session.scope.add(() => this.reliefColumn.end())
    this.partisans = [this.player, ...this.comrades]
    this.planes = []
    /** The view of each plane and of each paratrooper in the air, to take away with him once his part is over. */
    this.views = new Map()
    /** The soldiers on foot still standing or falling; one who has come to lie joins the `corpses`. */
    this.soldierViews = new Set()
    this.landed = 0
    this.landedCanopies = new Set()
    this.corpses = new Corpses()
    this.addMesh(this.corpses.mesh)
    this.session.scope.add(() => this.corpses.end())
    this.wave = 0
    this.nextGrenadeAt = 0
  }

  /**
   * The player at his post by the east wall. He walks about the yard to hold another wall, kept inside it by its walls,
   * out of the `church` `Box3` and off his living comrades; the stronghold is surrounded, so he never leaves it.
   */
  placePlayer(church, trunks, aimClip) {
    const size = { ...manSize }
    const inside = { x: yard.length / 2 - yard.wall.thickness / 2 - size.length / 2, z: yard.width / 2 - yard.wall.thickness / 2 - size.width / 2 }
    const isBlocked = (from, direction, distance) => {
      const x = from.x + direction.x * distance, z = from.z + direction.z * distance, margin = size.length / 2
      const inChurch = x > church.min.x - margin && x < church.max.x + margin && z > church.min.z - margin && z < church.max.z + margin
      const inTrunk = trunks.some(({ min, max }) => x > min.x - margin && x < max.x + margin && z > min.z - margin && z < max.z + margin)
      return inChurch || inTrunk || this.comrades.some(comrade => comrade.alive && Math.hypot(comrade.x - x, comrade.z - z) < size.length)
    }
    this.player = new Character({ ...postAt(openingPost), yaw: openingPost.yaw, pitch: openingPost.pitch, y: .89, size,
      strikeHeight, actions: { attack: .1 }, crouch: yardCrouch, pitchRange: { min: -Math.PI / 6, max: Math.PI / 2.5 }, targets: this.targets,
      groundAt, isBlocked, obstacleAt: this.obstacleAt, bounds: { min: { x: -inside.x, z: -inside.z }, max: inside } })
    const layout = inputLayouts.firstPerson
    const input = new Input({ ...layout, ...isTouchScreen && { buttonDict: { ...fpsTouchButtons, crouch: icons.sneak } },
      ...this.controlMode && { mode: this.controlMode } })
    this.controlInput = input
    this.touchLook = new TouchLook(this.player, { onTap: () => input.queueTapAttack() })
    if (this.controlMode) this.setControlMode(this.controlMode)
    this.weapon = mauser
    this.trigger = new TriggerKeys(this.player, input, new Firearm(drvarGun(mauser.firearm)))
    this.weaponView = new WeaponView(this.player, () => this.trigger.firearm, mauser, {
      figure: loadedModel(playerFigure), clip: aimClip, dress: firstPersonArms.dress,
    })
    this.session.scope.add(() => this.disposeScene(this.weaponView.overlay.scene))
    const mouseLook = new MouseLook(this.player)
    this.controllers.push(new WalkKeys(this.player, input), mouseLook, this.touchLook, this.trigger)
    const playerModel = new CharacterModel(this.player, { mesh: createPlayerBox({ visible: false }) })
    const spatial = audioPoint(playerModel)
    this.singleShot = new Sound(gunSounds.rifle.shot, { profile: 'rifle', spatial })
    this.burstShot = new Sound(gunSounds.burst.shot, { profile: 'rifle', spatial })
    playerModel.sounds.push(this.singleShot, this.burstShot)
    this.shotsHeard = this.shotsAtEquip = this.player.shotsFired
    this.audioPlayer = () => playerModel
    this.add(this.player, playerModel, new FirstPersonView(this.player, { camera: this.camera, weaponSrc: null, behind: 0,
      readiness: () => this.trigger.firearm.readiness }))
  }

  /** `figure` in its default look, or in the game's `look` of it in its place, on its model's own clothes. */
  dressedAs(figure, look) {
    if (!look) return figure
    return { ...figure, dress: mesh => {
      figure.dress?.(mesh)
      dressFighter(mesh, look.outfit, this.outfits, look.hatColor)
      look.dress?.(mesh)
    } }
  }

  /**
   * A comrade at his post.
   */
  placeComrade(post, { figure, look }) {
    const gun = drvarGun(figure.firearm)
    const { reach, damage } = gun
    // his gun's rounds, rate and reloads are his defender's, so his body has none
    const { body, model } = makeCharacter(this.dressedAs(figure, look), { ...postAt(post, post.inset ?? comradeInset), yaw: post.yaw,
      walks: false, targets: this.targets, strikeHeight, reach, damage: [damage, damage], pitchRange: { min: -Math.PI / 6, max: Math.PI / 2.5 },
      groundAt, obstacleAt: this.obstacleAt, crouch: yardCrouch, crouched: true, gun: null })
    if (gun.automatic) body.actions.attack = character.automaticSwing
    const defender = new Defender(body, { enemies: this.enemies, gun, sees: this.sees })
    this.controllers.push(defender)
    this.add(body, model)
    this.learnFalling({ body, model, figure })
    return body
  }

  /**
   * Loads in the background, from the start screen on, what only the Germans on foot bring: the German himself, and the
   * clips of the yard's men being hit and falling, as none is hit before a German fires. The paratroopers wait on the
   * ground until it has come; a failed load is tried again.
   */
  loadOnFoot() {
    if (this.onFoot || this.onFootLoad) return
    const figures = [...inYard]
    // the clip of each move by the name the whole figure gives it, fitted to the figure of the yard, which has loaded
    const clipsOf = ([whole, figure]) => Promise.all(clipsOnFoot.map(state => requestClip(figure.model, whole.model.animDict[state])))
    const enemyClips = requestModels([...coverSoldierModels]).then(() => requestClip(coverSoldiers.german.model, 'Toss Grenade'))
    this.onFootLoad = Promise.all([enemyClips, Promise.all(figures.map(clipsOf))])
      .then(([throwClip, clips]) => {
        if (!this.session.active) return
        this.throwClip = throwClip
        this.onFoot = new Map(figures.map(([, figure], i) => [figure, clips[i]]))
        this.fallers.forEach(faller => this.teachFalling(faller))
      }, () => {
        this.onFootLoad = null
      })
  }

  /** Teaches one of the yard's men, `{ body, model }` of his yard `figure`, to be hit and fall, now or as the clips come. */
  learnFalling(faller) {
    this.fallers.push(faller)
    if (this.onFoot) this.teachFalling(faller)
  }

  teachFalling({ body, model, figure }) {
    const clips = this.onFoot.get(figure)
    clipsOnFoot.forEach((state, i) => learnClip({ body, model }, state, clips[i]))
  }

  /** The churchyard's wall of old stone all round, broken only by the gate in its west side, which sandbags bar. */
  buildYardWall() {
    const material = stoneWallMaterial()
    const { length, width, gate } = yard
    const { height, thickness } = yard.wall
    const blocks = []
    const side = (span, x, z, alongZ) => {
      const wall = createStoneWall({ length: span, height, thickness, material })
      wall.position.set(x, 0, z)
      if (alongZ) wall.rotation.y = Math.PI / 2
      this.addMesh(wall)
      blocks.push(wall)
    }
    side(length, 0, -width / 2, false)
    side(length, 0, width / 2, false)
    side(width, length / 2, 0, true)
    const leaf = (width - gate) / 2
    side(leaf, -length / 2, -(gate + leaf) / 2, true)
    side(leaf, -length / 2, (gate + leaf) / 2, true)
    // an improvised bunker: a wall of sandbags across the gate
    const sandbags = new Sandbags()
    sandbags.mesh.position.set(-length / 2, 0, 0)
    sandbags.mesh.rotation.y = Math.PI / 2
    this.addMesh(sandbags.mesh)
    return [...blocks, sandbags.mesh]
  }

  /** Alternate firing positions clear of buildings and the river, outside the churchyard's immediate approach. */
  openFiringPositions() {
    return firingRings.flatMap(radius => Array.from({ length: positionsPerRing }, (_, index) => {
      const angle = index * Math.PI * 2 / positionsPerRing
      return { x: Math.cos(angle) * radius, z: Math.sin(angle) * radius }
    })).filter(({ x, z }) => !this.houseAt(x, z, 1) && !(
      x > riverBanks.min.x && x < riverBanks.max.x && z > riverBanks.min.z && z < riverBanks.max.z))
  }

  /** Spreads the rubble heaps all round the stronghold; each covers as high as it is. */
  placeCovers() {
    const { randFloat } = THREE.MathUtils
    const heaps = []
    const spots = Array.from({ length: covers.count }, () => {
      let x, z
      do {
        const distance = randFloat(covers.near, covers.far), angle = randFloat(0, Math.PI * 2)
        x = Math.cos(angle) * distance
        z = Math.sin(angle) * distance
      } while (this.houseAt(x, z, covers.width[1]) || craters.some(pit => Math.hypot(x - pit.x, z - pit.z) < pit.radius + 2) || (
        x > westApproach.min.x - covers.width[1] && x < westApproach.max.x + covers.width[1]
          && z > westApproach.min.z - covers.width[1] && z < westApproach.max.z + covers.width[1]))
      const height = randFloat(...covers.height)
      const heap = createRockPile({ width: randFloat(...covers.width), height, material: this.rock })
      heap.position.set(x, groundAt(x, z), z)
      heaps.push(heap)
      return { x, z, height }
    })
    this.addMesh(...mergedInSquares(heaps))
    return spots
  }

  /** How far a shot travels before a solid object or an exposed wall stops it. */
  obstacleAt = (from, direction, reach) => {
    let distance = Math.min(reach, ...this.shotBlocks.map(block => rayBoxEntry(from, direction, block) ?? Infinity))
    for (const { mesh, box } of this.surfaceBlocks) {
      const entry = rayBoxEntry(from, direction, box)
      if (entry === null || entry >= distance) continue
      this.ruinRay.set(from, direction)
      this.ruinRay.far = distance
      distance = this.ruinRay.intersectObject(mesh)[0]?.distance ?? distance
    }
    return distance
  }

  /** Whether one at `from` sees `to`, both `{ x, y, z }`, past the houses and the church. */
  sees = (from, to) => {
    const way = { x: to.x - from.x, y: to.y - from.y, z: to.z - from.z }
    const distance = Math.hypot(way.x, way.y, way.z)
    if (distance === 0) return true
    const direction = { x: way.x / distance, y: way.y / distance, z: way.z / distance }
    return this.obstacleAt(from, direction, distance) >= distance
  }

  /** The ground a house covers at `x, z`, `margin` metres round it included, if any does. */
  houseAt(x, z, margin = 0) {
    return this.footprints.find(({ min, max }) =>
      x > min.x - margin && x < max.x + margin && z > min.z - margin && z < max.z + margin)
  }

  /** The point `x, z`, or, in a house, the one just outside its nearest wall, where one who came down on its roof stands. */
  besideHouse(x, z) {
    const house = this.houseAt(x, z)
    if (!house) return { x, z }
    const { min, max } = house, out = 1
    const ways = [[x - min.x, { x: min.x - out, z }], [max.x - x, { x: max.x + out, z }],
      [z - min.z, { x, z: min.z - out }], [max.z - z, { x, z: max.z + out }]]
    return ways.sort((a, b) => a[0] - b[0])[0][1]
  }

  start() {
    super.start()
    this.sendWave()
    for (const [index, wave] of waves.entries()) {
      if (index === 0) continue
      this.session.gameplay.after(wave.start, () => {
        this.wave = index
        if (index === 1) this.ui.showMessage(messages.secondWave)
        this.sendWave()
      })
    }
    this.session.gameplay.after(reliefAt, () => this.sendRelief())
  }

  /** The next wave's vees, one after another, flying over the town from either side. */
  sendWave() {
    const wave = waves[this.wave]
    if (this.wave === 0) this.ui.showMessage(messages.firstWave)
    for (const pass of wave.passes)
      this.session.gameplay.after(pass.at, () => this.sendVee(wave, pass))
  }

  addBombSmoke(fires) {
    for (const [i, { x, z, base }] of fires.entries()) {
      const opacity = .26 + i * .025
      const plume = new Smoke({ num: 22, size: 3.1 + i * .4, color: 0x554c44, opacity, minRadius: .3, maxRadius: 1.25,
        minVelocity: .7, maxVelocity: 1.35, min: -11, max: 0 })
      const { mesh } = plume
      mesh.position.set(x, base + .65, z)
      mesh.rotation.z = .23
      mesh.frustumCulled = false
      this.add({ mesh, update: (dt, t) => {
        plume.update(dt, t, { rotateY: 0 })
        mesh.material.opacity = opacity * (1 - .77 * THREE.MathUtils.smoothstep(this.session.clock.now, 21, waves[1].start + 9))
      } })
    }
  }

  sendRelief() {
    this.relief = reliefLeaders.map(({ figure, look }, i) => {
      const { body, model } = makeCharacter(this.dressedAs(figure, look), { x: reliefStart - i * 1.5, z: (i - 1) * 1.5,
        yaw: 0, solid: false, groundAt })
      body.steer({ ahead: 1, running: true })
      this.add(body, model)
      this.learnFalling({ body, model, figure })
      return body
    })
    this.reliefColumn.follow(this.relief[0])
    this.ui.showMessage(messages.relief)
  }

  welcomeRelief() {
    this.reliefArrived = true
    this.relief.forEach(body => body.steer())
    this.victory(messages.victory, messages.victoryTitle)
    optionalEffect(this, 'Lika brigade voice', () => {
      const speech = globalThis.speechSynthesis
      const voice = speech?.getVoices().find(({ lang, localService }) => localService && /^(sr|hr|bs)(-|$)/i.test(lang))
      if (!voice || config.volume <= 0) return
      const shout = new SpeechSynthesisUtterance(messages.victoryTitle)
      shout.voice = voice
      shout.volume = config.volume
      speech.speak(shout)
    })
  }

  render() {
    if (this.reliefArrived) {
      this.camera.position.set(-yard.length / 2 + 2, 5.2, 6.5)
      this.camera.lookAt(reliefLine - 6, 1.2, 0)
    }
    super.render()
    if (this.weaponView && !this.reliefArrived && !this.player.dead) this.weaponView.render(this.renderer, this.camera.aspect)
  }

  sendVee(wave, pass) {
    for (const [index, transport] of formationFor(wave, pass).entries()) {
      const body = new Transport({ ...transport, groundAt })
      body.sent = 0
      // Only the second jumper of the lead aircraft carries a grenade.
      body.bomberJump = index === 0 ? 2 : null
      // seen only from afar, so the light one (owner)
      const view = new Ju52(body, ju52LowpolyModel)
      this.planes.push(body)
      this.views.set(body, view)
      this.add(body, view)
    }
  }

  /** A soldier come to lie stays where he fell, drawn among the corpses: his own figure, with its bones, goes. */
  layDead() {
    const lying = [...this.soldierViews].filter(view => view.lying)
    if (!lying.length) return
    this.corpses.add(...lying.map(view => view.mesh))
    for (const view of lying) this.soldierViews.delete(view)
    this.remove(...lying)
  }

  /**
   * A plane that has let all its men go and flown as far past the drop as it came in, out of sight, is gone: nothing
   * left to draw or move. One shot down stays where it fell.
   */
  retirePlanes() {
    for (const plane of [...this.planes]) {
      if (!plane.alive || plane.sent < plane.jumpers || plane.travelled < plane.drop.from + plane.drop.to) continue
      this.planes.splice(this.planes.indexOf(plane), 1)
      this.remove(plane, this.views.get(plane))
      this.views.delete(plane)
    }
  }

  /** Each paratrooper a plane lets go of sinks from where it is, the wind drifting him the same way for all. */
  dropJumpers() {
    for (const plane of this.planes)
      while (plane.sent < plane.jumped) {
        plane.sent++
        const body = new Parachutist({ x: plane.x, y: plane.y - 3, z: plane.z, groundAt,
          drift: { x: -wind, z: THREE.MathUtils.randFloatSpread(wind) } })
        body.carriesGrenade = plane.sent === plane.bomberJump
        const view = new ParachutistSprite(body, { texture: this.textures.get(parachutistArt.picture),
          collapseTexture: this.textures.get(parachuteCollapseArt.picture), landingTexture: this.textures.get(parachutistLandingArt.picture) })
        this.enemies.push(body)
        this.views.set(body, view)
        this.add(body, view)
      }
  }

  /**
   * A paratrooper on the ground goes on as a soldier on foot, the living one to a fighting position; the paratrooper
   * himself, his part over, leaves the game.
   */
  landJumpers() {
    if (!this.onFoot) return this.loadOnFoot()
    for (const body of this.enemies.filter(enemy => enemy instanceof Parachutist && enemy.grounded
      && (enemy.dead || this.views.get(enemy)?.landingFinished))) {
      this.enemies.splice(this.enemies.indexOf(body), 1)
      const jumperView = this.views.get(body)
      this.remove(body)
      jumperView.update(0)
      jumperView.detachSoldier()
      this.landedCanopies.add(jumperView)
      this.views.delete(body)
      const { x, z } = this.besideHouse(body.x, body.z)
      const soldier = landedSoldier(body, { x, z, groundAt })
      this.enemies.push(soldier)
      // each with the next of the rifleman's faces, so no two neighbours look alike
      const dress = riflemanDresses[this.landed++ % riflemanDresses.length]
      const view = new CoverSoldierModel(soldier, { front: this.player,
        viewer: this.player, soldier: { ...coverSoldiers.german, dress } })
      this.soldierViews.add(view)
      this.add(soldier, view)
      if (body.dead) continue
      const { burst, rise } = waves[this.wave]
      soldier.carriesGrenade = body.carriesGrenade
      const range = soldier.carriesGrenade ? grenades.spoon.distance : fireRange
      const controller = new ParatrooperAI(soldier, {
        id: this.landed, targets: this.partisans, places: this.firingPlaces,
        rubble: this.coverSpots, open: this.openSpots, objective: stronghold, covers, range, fireRange, rise, burst,
        route: (from, to) => this.streets.route(from, to),
        clear: (from, to) => this.streets.clear(from, to),
        allowed: ({ x, z }) => Math.hypot(x, z) >= covers.near - .001 && !this.houseAt(x, z, .6),
        sees: this.clearEnemyShot, firingPosition: this.hasFiringPosition, allowFire: this.canOpenFire,
        throwGrenade: () => this.tryGrenade(soldier, view),
        group: this.groundGroup,
      })
      this.landedControllers.set(soldier, controller)
      this.controllers.push(controller)
    }
  }

  /** A bomber has one throw. A fallen bomber never transfers it to another soldier. */
  tryGrenade(soldier, view) {
    if (!soldier.carriesGrenade || !soldier.alive || soldier.state !== 'idle' || this.session.clock.now < this.nextGrenadeAt) return false
    const distance = target => Math.hypot(target.x - soldier.x, target.z - soldier.z)
    const target = this.partisans.filter(body => body.alive && distance(body) <= grenades.spoon.distance && distance(body) >= grenadier.near
      && this.clearEnemyShot(soldier, { eye: standingEye(body) })).sort((a, b) => distance(a) - distance(b))[0]
    if (!target || !soldier.throwGrenade(target, this.throwClip.duration)) return false

    soldier.carriesGrenade = false
    this.nextGrenadeAt = this.session.clock.now + grenadePause
    view.anim.addAction('throw', this.throwClip)
    // every soldier throws the spoon grenade, the one with the fewest triangles (owner)
    const hand = new GrenadeHand(soldier, {
      kind: grenades.spoon,
      onBurst: point => this.grenadeBurst(point, soldier),
      isBlocked: (from, direction, distance) => this.obstacleAt(from, direction, distance) < distance,
    })
    hand.throwAt(target)
    this.add(hand, hand.grenade, new GrenadeModel(hand.grenade, { model: grenadeModels.spoon }),
      new GrenadeInHand(hand, view.model, grenadeModels.spoon))
    this.ui.showMessage(messages.grenadeWarning)
    return true
  }

  grenadeBurst(point, thrower) {
    const origin = { ...point, y: point.y + .15 }
    const targets = [...this.partisans, ...this.enemies].filter(body => Math.abs(body.y - point.y) <= hits.grenade.radius)
    for (const { body, damage } of blast(point, targets, 'grenade'))
      if (this.sees(origin, body)) body.takeHit(damage, thrower)
  }

  canOpenFire = () => {
    const { fireLimit } = waves[this.wave]
    let firing = 0
    for (const enemy of this.enemies) {
      if (enemy.alive && (enemy.state === 'aim' || enemy.state === 'attack')) firing++
      if (firing >= fireLimit) return false
    }
    return true
  }

  clearEnemyShot = (from, to) =>
    this.sees({ x: from.x, y: groundAt(from.x, from.z) + eyeHeight, z: from.z }, to.eye)

  hasFiringPosition = ({ x, z }) => {
    if (Math.hypot(x, z) < covers.near - .001 || this.houseAt(x, z, .6)) return false
    const from = { x, y: groundAt(x, z) + eyeHeight, z }
    return this.partisans.some(partisan => partisan.alive && Math.hypot(x - partisan.x, z - partisan.z) <= fireRange
      && this.sees(from, standingEye(partisan)))
  }

  equipWeapon(weapon) {
    this.weaponView.equip(weapon)
    this.trigger.equip(new Firearm(drvarGun(weapon.firearm)))
    this.weapon = weapon
    this.shotsHeard = this.shotsAtEquip = this.player.shotsFired
  }

  /** Hand over the gun only if its defender has fallen. */
  takeMachineGun() {
    const [gunner] = this.comrades
    if (!gunner.dead || this.weapon === machineGun) return
    this.equipWeapon(machineGun)
    this.ui.showMessage(messages.machineGun)
  }

  update(dt, t) {
    super.update(dt, t)
    const shots = this.player.shotsFired
    const { automatic } = this.trigger.firearm
    playGunfire(automatic ? this.burstShot : this.singleShot, this.shotsHeard - this.shotsAtEquip,
      shots - this.shotsAtEquip, automatic ? gunSounds.burst.reports : 1)
    this.shotsHeard = shots
    this.reliefColumn?.update(dt)
    for (const [soldier, controller] of this.landedControllers) {
      if (!soldier.dead) continue
      controller.end()
      const index = this.controllers.indexOf(controller)
      if (index >= 0) this.controllers.splice(index, 1)
      this.landedControllers.delete(soldier)
    }
    this.dropJumpers()
    this.landJumpers()
    this.groundGroup.update(dt, this.landedControllers.values())
    for (const view of this.landedCanopies)
      if (view.collapseFinished) {
        this.remove(view)
        view.dispose()
        this.landedCanopies.delete(view)
      }
    this.retirePlanes()
    this.layDead()
    this.targets.length = 0
    this.targets.push(...this.enemies.filter(enemy => enemy.alive && enemy.exposed !== false))
    if (this.player.dead) return this.lose(messages.fallen)
    if (this.session.state !== 'running') return
    if (this.comrades[0].dead) this.takeMachineGun()
    this.weaponView?.update(dt)
    if (this.relief?.[0].x >= reliefLine) this.welcomeRelief()
  }

  sceneUI() {
    const remaining = Math.max(0, Math.ceil(reliefAt - this.session.clock.now))
    const minutes = Math.floor(remaining / 60)
    const seconds = String(remaining % 60).padStart(2, '0')
    const reliefStatus = this.reliefArrived ? messages.victoryTitle
      : this.relief ? messages.approaching : messages.holdUntilRelief(`${minutes}:${seconds}`)
    return /* html */`
      <div class="top-left ${currentStyleClasses().score}">
        <div>
          Wave: ${this.wave + 1}
          <br><small>${reliefStatus}</small>
        </div>
      </div>
    `
  }
}

function createMorningSky() {
  const geometry = new THREE.SphereGeometry(810, 32, 16)
  const { position } = geometry.attributes
  const horizon = new THREE.Color(morning.haze), upper = new THREE.Color(morning.upperSky)
  const color = new THREE.Color(), colors = []
  for (let i = 0; i < position.count; i++) {
    const height = position.getY(i) / 810
    color.copy(horizon).lerp(upper, THREE.MathUtils.smoothstep(height, .01, .65))
    colors.push(color.r, color.g, color.b)
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  const sky = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide,
    depthWrite: false, fog: false }))
  sky.renderOrder = -1
  return sky
}

/** Keep the mountain silhouette near the horizon and show the scene's sky above it. */
function createPanorama(radius = 600) {
  const texture = new THREE.TextureLoader().load('/assets/images/background/planine.webp')
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.repeat.x = -1
  const geometry = new THREE.CylinderGeometry(radius, radius, 144, 64, 1, true)
  geometry.translate(0, -6, 0)
  const material = new THREE.MeshBasicMaterial({ map: texture, color: 0xc5d0da, side: THREE.BackSide, alphaTest: .5, fog: false })
  return new THREE.Mesh(geometry, material)
}
