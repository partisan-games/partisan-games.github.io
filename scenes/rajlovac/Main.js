import Scene3D from '/core/Scene3D.js'
import { Box3, DoubleSide, Fog, Group, MathUtils, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, PointLight, Raycaster, RingGeometry, Shape, ShapeGeometry, Vector3 } from 'three'
import { skyGradients } from '/core/constants.js'
import { createMoon, hemLight } from '/core3d/light.js'
import { groundTexture } from '/core3d/helpers.js'
import { fpsControls } from '/ui/Controls.js'
import Sound from '/core/io/audio/SoundSource.js'
import { audioPoint } from '/core/io/audio/audio3d.js'
import { gunSounds } from '/core/actor/gunSounds.js'
import { currentStyleClasses } from '/ui/styles.js'
import { icons, iconImages } from '/core/io/icons.js'
import { assets, isTouchScreen } from '/config.js'
import { loadModel } from '/core3d/loaders.js'
import { aircraft as aircraftModels } from '/core3d/actor/aircraft/ww2Aircraft.js'
import { description as germanLowpoly } from '/core3d/actor/derived/ww2/GermanLowpoly.js'
import facesInTurn from '/core3d/actor/characters/facesInTurn.js'
import { description as partisan } from '/core3d/actor/derived/ww2/Partisan.js'
import { withGrenades } from '/core3d/actor/characters/armedWith.js'
import { mp40 } from '/core3d/actor/weaponModels.js'
import { description as resistanceFighter } from '/core3d/actor/derived/ww2/ResistanceFighter.js'
import { danica } from '/core3d/actor/derived/ww2/PartisanWomen.js'
import { dressWithoutAccessories } from '/core3d/actor/characters/accessories.js'
import { grenadeModels } from '/core3d/actor/GrenadeModel.js'
import { dressedAs, facesOf, figureOf } from '/core3d/actor/looks/lookBook.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'
import withClips, { fighterClips, guardClips, infantryClips, modelsOf } from '/core3d/actor/characters/withClips.js'
import { requestModels, loadedModel } from '/core3d/assets/models.js'
import { createPlayerBox } from '/core3d/geometry/index.js'
import Character, { manSize } from '/core/gameplay/bodies/characters/Character.js'
import GrenadeHand, { grenades } from '/core/gameplay/bodies/characters/GrenadeHand.js'
import Building from '/core/gameplay/bodies/buildings/Building.js'
import CharacterKeys from '/core/gameplay/controllers/CharacterKeys.js'
import CharacterAI from '/core/gameplay/controllers/CharacterAI.js'
import { firearmOf } from '/core/gameplay/Firearm.js'
import { keys } from '/core/io/keys.js'
import Input from '/core/io/Input.js'
import { inputLayouts } from '/core/io/inputLayouts.js'
import { uiTexts } from '/ui/texts.js'
import CharacterModel, { modelSize } from '/core3d/actor/characters/CharacterModel.js'
import makeCharacter from '/core3d/actor/characters/makeCharacter.js'
import worldQueries from '/core3d/actor/characters/worldQueries.js'
import Barricade, { models as barricadeModels } from '/core3d/actor/buildings/Barricade.js'
import MouseLook from '/core3d/actor/characters/MouseLook.js'
import TouchLook from '/core3d/actor/characters/TouchLook.js'
import FirstPersonView from '/core3d/actor/characters/FirstPersonView.js'
import { heldWeapons } from '/core3d/actor/FPSRenderer.js'
import BuildingModel from '/core3d/actor/buildings/BuildingModel.js'
import { rurals } from '/core3d/actor/buildings/Rural.js'
import Airfield, { airfieldThings } from '/core3d/actor/buildings/Airfield.js'
import CampProp, { campModels } from '/core3d/actor/buildings/CampProp.js'
import Igniter from './Igniter.js'
import Sortie from './Sortie.js'
import airfieldMarkings, { runway } from './airfieldMarkings.js'
import MolotovView from '/core3d/actor/MolotovView.js'
import Comrade, { comrade } from './Comrade.js'
import { texts } from '/scenes/texts.js'
import { toughness } from '/core/gameplay/durability.js'
import { parkedAircraft, parkedPose } from './aircraftLayout.js'
import { createRajlovacTerrain } from './terrain.js'
import InstancedParts from '/core3d/assets/InstancedParts.js'
import { instancedCopies } from '/core3d/assets/instancedCopies.js'
import { wearMarkings } from '/core3d/markings.js'
import fpsControlChoice from '/scenes/fpsControlChoice.js'
import { fpsTouchButtons } from '/scenes/fpsTouchButtons.js'
import Streets from '/core/gameplay/Streets.js'
import seesAtEyeHeight from './seesAtEyeHeight.js'
import Searchlights from './Searchlights.js'
import fighterStartScreen, { fighters, weapons } from './startScreen.js'

const text = texts.rajlovac

const mapSize = 200
const molotovCount = parkedAircraft.length * 2 // One bottle per target and one spare for a miss.
// The company crossed the Bosna west of the field into the maize on its bank, attacked eastward and withdraws to the
// maize by the road Kiseljak–Sarajevo in the south-west, where the battalion waits (scenes/rajlovac/README.md#rajlovac-1011-avgust-1943);
// x runs east, z south.
export const exit = { x: -125, z: 85 }
const exitRadius = 5
/** The arrows on the ground the way to the exit once it opens: their length and the gap between them, in metres. */
const escapeArrow = { length: 1.6, gap: 10 }

/** The ways round `solids`, the meshes that block, each taken as its footprint, for the arrows to the exit. */
export function escapeWays(solids) {
  return new Streets(solids.map(solid => {
    const { min, max } = new Box3().setFromObject(solid)
    return { min: { x: min.x, z: min.z }, max: { x: max.x, z: max.z } }
  }))
}
export const playerStart = { x: -150, z: 0 }
const playerHealth = 100
/**
 * A guard's hit deals a whole number in this range, as a bullet grazes or strikes square: from a quarter of the
 * player's health up to just over half of it, so two to four hits kill him and one never does (owner).
 */
export const guardHit = [playerHealth / 4, playerHealth * .55]
export const comradeStarts = [{ x: -152, z: -2 }, { x: -153, z: 2 }, { x: -155, z: 0 }]
/** The maize at the crossing and at the way out, each a patch of rows (`width` along x, `depth` along z). */
export const cornFields = [{ x: -151, z: 0, width: 12, depth: 14 }, { x: -134, z: 85, width: 12, depth: 12 }]
const cornSpacing = { row: 1.4, plant: 1.2 }
/** The metres from a maize field beyond which its plants are drawn lighter, too far to tell apart. */
/** The squares of metres the parked planes are batched in, and the metres off a square's middle within which its planes are drawn full. */
const aircraftSquare = 60
/** The hangars by the runway, the crew asleep in them, and where they come out of when the alarm wakes them. */
const hangars = [
  { kind: 't2-hangar', x: 55, z: -45, door: { x: 34, z: -45 } },
  { kind: 'arched-hangar', x: 58, z: 30, door: { x: 40, z: 30 } },
]
const fieldShelter = { x: 24, z: 66 }
/** The crew that runs out of the hangars at the alarm: first those who light the haystacks, one each, then the rest. */
const crewCount = 5
/**
 * The watchtowers in the middle of the field and by the Ju 87s, and the bunkers at either end of the western line, each
 * with a searchlight on top that a shot can break.
 */
const watchtowers = [{ x: 30, z: -2 }, { x: -20, z: 80 }]
export const bunkerPosts = [{ x: -98, z: -50 }, { x: -104, z: 58 }]
/**
 * The garrison of each bunker, at rest in its room until the alarm: then they run out by the doorway and the open
 * trench before it, and fight; with no alarm the partisans may walk in on them (owner). In metres from the bunker's
 * post, as it stands turned a quarter: the room is west of the doorway, the trench east of it, open to the south.
 */
/** How far from its post, in metres, a bunker reaches at most. */
const bunkerReach = 7
export const bunkerGarrison = {
  men: [{ x: -1.5, z: -1 }, { x: -1.5, z: 1.2 }],
  way: [{ x: 2, z: .55 }, { x: 3.2, z: .55 }, { x: 3.2, z: 5.5 }],
}
// The garrison lit haystacks to light the field (Todorović); they flank the approach, so their light is something to
// avoid. A man of the crew runs to each with a can of fuel, and the hay catches slowly.
const haystackPositions = [[-118, -30], [-100, 48], [-60, -78]]
const haystackFire = { pour: 3, growth: 20, light: 800 }
// Long after the alarm, troops from Sarajevo come in two lorries up the road from the south-east; the brigade
// historically left before them.
// when the men from Sarajevo come, as the lorries that brought them did, where each group comes into the field along
// the road, at its far edge, and how many in each
const reinforcements = { delay: 280, groups: [105, 100], men: 3 }
const roadAt = z => 121 + .15 * z
/** The arc of fortified positions west of the planes, after the map: two stretches of sandbags each, along the arc. */
const arc = { x: -30, z: 0, radius: 82 }
const arcPoint = (degrees, radius = arc.radius) => {
  const angle = MathUtils.degToRad(degrees)
  return { x: arc.x + Math.cos(angle) * radius, z: arc.z + Math.sin(angle) * radius }
}
/**
 * Where on the arc the posts stand, in degrees: none across the way from the maize to the nearest planes, so the
 * band can burn the first one before it is seen (owner).
 */
const postDegrees = [120, 140, 160, 200, 220, 240]
/** A barricade at its spot, raised by the ground there: its box already stands on y = 0, so the ground adds to it. */
export function placedBarricade({ x, z, rotation }, heightAt) {
  const { mesh } = new Barricade()
  mesh.position.x = x
  mesh.position.y += heightAt(x, z)
  mesh.position.z = z
  mesh.rotation.y = rotation
  return mesh
}

export const barricadePositions = postDegrees.flatMap(degrees => {
  const angle = MathUtils.degToRad(degrees), center = arcPoint(degrees)
  const along = { x: -Math.sin(angle), z: Math.cos(angle) }
  return [-.5, .5].map(side => ({
    x: center.x + along.x * side * Barricade.width,
    z: center.z + along.z * side * Barricade.width,
    // a turn of the y axis by r lays the model's x along (cos r, -sin r), here the arc's tangent
    rotation: Math.PI / 2 - angle,
  }))
})
/** The sentries behind the sandbags, facing the river, whence an attack is awaited, and the pair walking round the planes. */
export const sentryPosts = postDegrees.map(degrees => ({ ...arcPoint(degrees, arc.radius - 2), facing: arcPoint(degrees, 400) }))
const patrols = [{ start: { x: -36, z: -32 }, facing: { x: -36, z: 100 }, distance: 50 },
  { start: { x: 5, z: 30 }, facing: { x: 5, z: -100 }, distance: 50 }]
export const difficulty = { guardSight: 12, litGuardSight: 100, darkGuardSight: 40, fireLightRadius: 20, guardFireRange: 40 }
const staticAircraftModel = model => ({ ...model, mergeStill: true })
const aircraftByKind = {
  do17: staticAircraftModel({ ...aircraftModels['do-17'].description.model, markings: false }),
  ju87: staticAircraftModel(aircraftModels['ju-87-lowpoly-2'].description.model),
  storch: staticAircraftModel(aircraftModels.storch.description.model),
}

function runwaySurface() {
  const texture = groundTexture({ file: 'terrain/asphalt.webp' })
  texture.repeat.set(2, 22)
  const material = new MeshBasicMaterial({ map: texture })
  const surface = new Mesh(new PlaneGeometry(runway.width, runway.length).rotateX(-Math.PI / 2), material)
  surface.position.set(runway.x, .025, runway.z)
  surface.receiveShadow = true
  return surface
}

function placeOnTerrain(mesh, heightAt) {
  mesh.updateMatrixWorld(true)
  const bounds = new Box3().setFromObject(mesh)
  mesh.position.y = heightAt((bounds.min.x + bounds.max.x) / 2, (bounds.min.z + bounds.max.z) / 2)
}

/** Generic guards, without presenting the mixed garrison as one uniform or a historical headcount; the two men by turns. */
const guards = [dressedAs(germanLowpoly, 'germanLowpoly'), dressedAs(germanLowpoly, 'germanLowpoly')]
  .map(description => withClips(infantryClips(description), guardClips))
const guardFaces = new Map(guards.map(guard => [guard, facesOf('germanLowpoly').map(({ dress }) => dress)]))
// The field the fighters move in: the planes, the crossing of the Bosna where the company starts and the way out.
export const fieldBounds = { min: { x: -160, z: -110 }, max: { x: 140, z: 110 } }
// Danica without the spoon grenades on her belt: every fighter here throws Molotov cocktails alone (owner, 2026-12-20)
const withoutBeltGrenades = description => ({ ...description, dress(mesh) {
  const ids = danica.accessories.filter(({ id }) => id.startsWith('bomba-')).map(({ id }) => id)
  dressWithoutAccessories(mesh, ids, () => description.dress(mesh))
} })
/**
 * The comrades, each his or her own figure and clothes, as no two partisans look alike, in a pixel art or default look
 * (owner); one is a woman, as a woman fought in the attack (docs/IGRE.md, Rajlovac history).
 */
const comradeLooks = [
  { figure: dressedAs(partisan, 'koca') },
  { figure: resistanceFighter, look: figureOf('worker', 'plava') },
  { figure: withoutBeltGrenades(danica.description), models: danica.models.filter(model => model !== grenadeModels.spoon) },
].map(({ figure, look, models = [] }) => ({ look, models,
  description: withClips(withGrenades(figure, 'molotov'), [...fighterClips, 'throw']) }))

function haystackLight(scene, body) {
  const light = new PointLight(0xff9a4a, 0, difficulty.fireLightRadius * 2, 2)
  light.position.set(body.x, body.y + body.size.height, body.z)
  light.castShadow = false
  scene.add(light)
  return { body, light }
}

/** The child indices that lead from `root` down to `part`. */
const pathOf = (root, part) => {
  const path = []
  for (let at = part; at !== root; at = at.parent) path.unshift(at.parent.children.indexOf(at))
  return path
}
/** The part of `root` at `path`, as `pathOf` gives it for a copy of the same model. */
const partAt = (root, path) => path.reduce((at, i) => at.children[i], root)

export default class FpsAirportScene extends Scene3D {
  constructor() {
    super({
      usePointerLock: true,
      canvasBackground: skyGradients.night,
      controlKeys: { ...fpsControls, [keys.crouch.label]: uiTexts.controls.sneak, [keys.special.label]: uiTexts.controls.grenade },
      reportText: text.report,
      controlModeChoice: fpsControlChoice(),
      customStartScreen: classes => fighterStartScreen(classes, { goal: text.goal,
        controlModeChoice: this.controlModeChoice && { ...this.controlModeChoice, default: this.controlMode },
        chosen: this.fighter }),
    })
    /** Whose hands and weapon the first-person view shows, as chosen on the start screen (owner). */
    this.fighter = fighters[0]
    /** The gun the player carries, as chosen on the start screen (owner). */
    this.weapon = 'mp40'
    this.siren = { sounds: [new Sound('air-raid-siren.mp3', { profile: 'ambience' })] }
    this.audioChildren.push(this.siren)
  }

  handleClick(e) {
    if (this.ui.screen !== 'start') return
    if (e.target.name === 'fighter') this.fighter = e.target.value
    if (e.target.matches?.('#start-screen input[type="image"]') && e.target.id in weapons) this.play(e.target.id)
  }

  /** The player takes up the gun chosen on the start screen, if he is already made; `init` arms him otherwise. */
  async prepare(choice) {
    if (choice in weapons) this.weapon = choice
    if (this.player) this.arm()
  }

  /** The player carries the chosen gun: its rate, magazine and reach, and its shot. */
  arm() {
    this.player.gun = firearmOf(weapons[this.weapon])
    this.playerModel.attackSound = this.playerShots[this.weapon]
  }

  takeReplayAssets() {
    const { terrain, runwayMesh, bunkers } = this.airfieldSurfaces
    return this.takeReplayMeshes(this.airfieldSurfaces, [terrain.ground, ...terrain.features, runwayMesh, ...bunkers])
  }

  async init(retained) {
    const aircraftToLoad = Object.values(aircraftByKind)
    await requestModels([...aircraftToLoad, rurals.haystack.model, rurals.corn.model, campModels.watchtower,
      ...hangars.map(({ kind }) => airfieldThings[kind].model), airfieldThings['field-shelter'].model,
      airfieldThings['jerry-can'].model, ...barricadeModels, ...modelsOf([...guards, ...comradeLooks.map(({ description }) => description)]),
      ...comradeLooks.flatMap(({ models }) => models)])
    if (!this.session.active) return
    this.scene.fog = new Fog(0x263244, 120, 420)
    hemLight({ scene: this.scene, skyColor: 0xc9d9f2, groundColor: 0x5c5962, intensity: 2.2 })
    this.sceneAudio.output.preload('explosion.mp3')
    const terrain = retained?.terrain ?? await this.session.keep(createRajlovacTerrain(), ({ ground, features }) => {
      this.disposeScene(ground)
      features.forEach(mesh => this.disposeScene(mesh))
    })
    const { ground, heightAt, features } = terrain
    this.heightAt = heightAt
    const runwayMesh = retained?.runwayMesh ?? runwaySurface()
    this.addMesh(ground, ...features, runwayMesh)
    this.solids = []

    this.guards = []
    const playerSolids = [ground]
    const world = {
      ...worldQueries(playerSolids),
      groundAt: (x, z) => this.floorAt(x, z),
      isBlocked: worldQueries(this.solids).isBlocked,
    }
    this.playerInput = new Input({ ...inputLayouts.firstPerson,
      ...isTouchScreen && { buttonDict: { ...fpsTouchButtons,
        crouch: icons.sneak,
        special: `<img src="${assets.images}${iconImages.molotov}" alt="Molotovljev koktel" width="40" height="40">` } },
      ...this.controlMode && { mode: this.controlMode } })
    this.controlInput = this.playerInput
    this.player = new Character({ ...playerStart, size: { ...manSize }, jumping: 'fly', health: playerHealth,
      actions: { attack: .3, throw: 1.6 }, strikeHeight: .82, crouch: true, targets: this.guards, ...world })
    this.player.face({ x: 0, z: playerStart.z })
    this.touchLook = new TouchLook(this.player, { onTap: () => this.playerInput.queueTapAttack() })
    if (this.controlMode) this.setControlMode(this.controlMode)
    const mouseLook = new MouseLook(this.player)
    this.controllers.push(new CharacterKeys(this.player, this.playerInput), mouseLook, this.touchLook)
    const playerModel = this.playerModel = new CharacterModel(this.player, { mesh: createPlayerBox({ visible: false }) })
    // the shot of each gun he may carry, his own, as he hears it; the one he carries is chosen at the start
    const shot = file => new Sound(file, { profile: 'rifle', spatial: audioPoint(playerModel) })
    this.playerShots = { mp40: shot(mp40.attackSound), rifle: shot(gunSounds.rifle.own) }
    playerModel.sounds.push(...Object.values(this.playerShots))
    this.arm()
    this.audioPlayer = () => playerModel
    this.add(this.player, playerModel, new FirstPersonView(this.player, { camera: this.camera,
      weaponSrc: () => `${assets.images}${heldWeapons[this.fighter][this.weapon]}` }))
    this.molotovs = molotovCount
    this.exitOpen = false
    this.alarmed = false
    this.aimedAircraftBody = null
    this.raycaster = new Raycaster()
    this.aircraftMeshes = []
    this.aircraftByMesh = new WeakMap()
    this.aircraftViewByBody = new Map()
    this.aircraftInstanceMeshes = []
    this.aircraftBodiesByInstance = new Map()
    this.aircraftBoundsByBody = new Map()
    const markerMaterial = this.markerMaterial = new MeshBasicMaterial({ color: 0xf0cd67, side: DoubleSide, transparent: true, opacity: .85, depthWrite: false })
    this.exitMarker = new Mesh(new RingGeometry(4.5, 5, 32), markerMaterial)
    this.exitMarker.rotation.x = -Math.PI / 2
    this.exitMarker.position.set(exit.x, heightAt(exit.x, exit.z) + .04, exit.z)
    this.exitMarker.visible = false
    this.addMesh(this.exitMarker)

    // The German report's generic "Ju" and courier types use available model approximations.
    const toughnessOf = { do17: 'bomber', ju87: 'diveBomber', storch: 'lightPlane' }
    const park = ({ kind, x, z, yaw }) => {
      const model = aircraftByKind[kind]
      const mesh = loadedModel(model), size = modelSize(mesh)
      const body = new Building({ kind: 'aircraft', ...toughness(toughnessOf[kind]), size, x, z,
        y: heightAt(x, z) + size.height / 2 })
      const { origin, pitch } = parkedPose(mesh, size.height)
      const view = new BuildingModel(body, { mesh, origin, smokyChance: .5 })
      view.mesh.rotation.set(pitch, yaw, 0, 'YXZ')
      view.mesh.traverse(part => this.aircraftByMesh.set(part, body))
      this.aircraftMeshes.push(view.mesh)
      this.aircraftViewByBody.set(body, view)
      this.add(body, view)
      return body
    }
    this.aircraft = parkedAircraft.map(park)
    this.markPlanes()

    const standing = (mesh, { x, z }, yaw = 0) => {
      mesh.position.set(x, 0, z)
      mesh.rotation.y = yaw
      placeOnTerrain(mesh, heightAt)
      return mesh
    }
    const hangarMeshes = hangars.map(({ kind, x, z }) => standing(new Airfield(kind).mesh, { x, z }))
    const shelter = standing(new Airfield('field-shelter').mesh, fieldShelter, Math.PI / 2)
    const towers = watchtowers.map(post => {
      const tower = new CampProp(loadedModel(campModels.watchtower))
      standing(tower.mesh, post)
      // the level's own beam reaches across the field, far past the 24 m the tower's light reaches in the camp
      tower.setState('off')
      tower.mesh.updateMatrixWorld(true)
      return tower
    })
    const lampAt = tower => tower.aims[0].getWorldPosition(new Vector3())
    let bunkers = retained?.bunkers
    if (!bunkers) {
      const bunker = await this.session.keep(loadModel({ file: 'building/bunker.fbx', size: 3, texture: 'pixel-art/terrain/concrete.webp',
        gameAssets: this.gameAssets }), mesh => this.disposeScene(mesh))
      bunkers = bunkerPosts.map((post, i) => standing(i ? bunker.clone(true) : bunker, post, -Math.PI / 2))
    }
    this.addMesh(...bunkers)
    this.airfieldSurfaces = { terrain, runwayMesh, bunkers }
    this.bunkerFloors = worldQueries(bunkers)
    this.searchlights = new Searchlights(this.scene)
    towers.forEach((tower, i) => this.searchlights.add(lampAt(tower), lampAt(tower).y, i * Math.PI, tower))
    bunkerPosts.forEach((post, i) => this.searchlights.add(post, 3.5, Math.PI / 2 + i * Math.PI))

    this.haystackFires = haystackPositions.map(([x, z]) => {
      const mesh = loadedModel(rurals.haystack.model), size = modelSize(mesh)
      const body = new Building({ size, x, z, y: heightAt(x, z) + size.height / 2 })
      const view = new BuildingModel(body, { mesh, smokyChance: 0 })
      this.add(body, view)
      return { ...haystackLight(this.scene, body), view, startedAt: null }
    })
    const barricades = barricadePositions.map(spot => placedBarricade(spot, heightAt))

    this.solids.push(...hangarMeshes, shelter, ...towers.map(({ mesh }) => mesh), ...bunkers, ...this.haystackFires.map(({ view }) => view.mesh), ...barricades)
    this.addMesh(...barricades)
    playerSolids.push(...this.solids)
    this.escapeWays = escapeWays(this.solids)
    const bounds = fieldBounds
    this.scene.updateMatrixWorld(true)
    this.createAircraftInstances()

    this.comradeClaims = new Map()
    this.comrades = comradeStarts.map(({ x, z }, i) => this.addComrade(x, z, i, { bounds, world }))
    this.guardTargets = [this.player, ...this.comrades]
    this.guardControllers = []
    this.guardPlacement = { bounds, world }
    this.nextGuardLook = facesInTurn(guardFaces)
    for (const { x, z, facing } of sentryPosts) this.spawnGuard(x, z, { way: 'defend', facing })
    for (const patrol of patrols)
      for (const side of [0, 2])
        this.spawnGuard(patrol.start.x + side, patrol.start.z, { way: 'patrol', facing: patrol.facing, patrolDistance: patrol.distance })
    this.garrisons = bunkerPosts.flatMap(post => bunkerGarrison.men.map(man => ({
      controller: this.spawnGuard(post.x + man.x, post.z + man.z, { controlled: false, facing: { x: post.x, z: post.z } }),
      way: bunkerGarrison.way.map(point => ({ x: post.x + point.x, z: post.z + point.z })),
    })))

    this.molotovHand = new GrenadeHand(this.player, {
      kind: grenades.molotov,
      isBlocked: (from, direction, distance) => this.player.isBlocked(from, direction, distance),
      onBurst: point => this.resolveMolotov(point),
    })
    this.add(this.molotovHand, this.molotovHand.grenade, new MolotovView(this.molotovHand.grenade))

    const parked = this.aircraft.map(({ x, z, size }, i) => ({ x, z, size, yaw: parkedAircraft[i].yaw }))
    const moon = createMoon({ color: 0x9fbaff, planetColor: 0xe7edff, intensity: 1.2 })
    // At this distance its point-light shadows are imperceptible; avoid rendering six shadow faces per frame.
    moon.traverse(part => {
      if (part.isLight) part.castShadow = false
    })
    this.addMesh(airfieldMarkings(mapSize, parked, heightAt), ...cornFields.map(field => this.corn(field, heightAt)),
      moon, ...hangarMeshes, shelter, ...towers.map(({ mesh }) => mesh))
  }

  addComrade(x, z, i, { bounds, world }) {
    const { body, model } = makeCharacter(this.dressedAs(comradeLooks[i]), { x, z, bounds, targets: this.guards, ...world })
    // a rifle carries as far for a partisan as for a guard; the catalogue's reach would let them pick guards off unseen
    body.reach = difficulty.guardFireRange
    const hand = new GrenadeHand(body, {
      kind: grenades.molotov,
      isBlocked: (from, direction, distance) => body.isBlocked(from, direction, distance),
      onBurst: point => this.burn(this.comradeClaims.get(body), point, body),
    })
    const raider = new Comrade(body, { leader: this.player, hand, alarmed: () => this.alarmed, enemies: this.guards,
      aircraft: this.aircraft, claims: this.comradeClaims, sees: (from, to) => seesAtEyeHeight(world, from, to),
      gap: comrade.gap + i * 2 })
    this.controllers.push(raider)
    this.add(body, model, hand, hand.grenade, new MolotovView(hand.grenade))
    return body
  }

  /** The comrade's figure in `look`'s clothes, its textures shared by all who wear them. */
  dressedAs({ description, look }) {
    if (!look) return description
    this.outfits ??= new Map()
    // the look in place of his default one, on his model's own clothes
    return { ...description, dress: mesh => {
      dressFighter(mesh, look.outfit, this.outfits, look.hatColor)
      look.dress?.(mesh)
    } }
  }

  /**
   * A guard at `x`, `z` keeping his calm `way`, facing `facing`; `controlled` false leaves his controller to the caller,
   * as an igniter's man takes it up only once his haystack burns.
   */
  /**
   * The ground a man stands on: the terrain, or the floor of a bunker he is in, which lies higher; the height under the
   * bunker's ceiling the floor is sought from keeps its roof from passing for it.
   */
  floorAt(x, z) {
    const ground = this.heightAt(x, z)
    if (!this.bunkerFloors || !bunkerPosts.some(post => Math.hypot(post.x - x, post.z - z) < bunkerReach)) return ground
    const from = { x, y: ground + 1.5, z }
    return this.bunkerFloors.impactAt(from, { x: 0, y: -1, z: 0 }, 1.5)?.point.y ?? ground
  }

  spawnGuard(x, z, { way = 'wander', facing, patrolDistance, controlled = true } = {}) {
    const { bounds, world } = this.guardPlacement
    const { body, model } = makeCharacter(this.nextGuardLook(guards[this.guards.length % guards.length]), { x, z, bounds, targets: this.guardTargets, ...world })
    body.damage = guardHit
    const controller = new CharacterAI(body, {
      target: this.player, way, sight: difficulty.guardSight, patrolDistance,
      sees: (from, to) => seesAtEyeHeight(world, from, to),
    })
    if (facing) body.face(facing)
    if (way === 'defend') this.postSentry(controller)
    if (controlled) this.controllers.push(controller)
    this.guardControllers.push(controller)
    this.add(body, model)
    this.guards.push(body)
    return controller
  }

  /** The crew wakes in the hangars: one man to each haystack with a can of fuel, the rest after the partisans. */
  wakeCrew() {
    for (let i = 0; i < crewCount; i++) {
      const { door } = hangars[i % hangars.length]
      const at = { x: door.x - (i >> 1) * 1.5, z: door.z + (i % 2) * 2 }
      const stack = this.haystackFires[i]
      if (!stack) {
        this.alert(this.spawnGuard(at.x, at.z))
        continue
      }
      const controller = this.spawnGuard(at.x, at.z, { controlled: false })
      this.controllers.push(new Igniter(controller, { stack: stack.body, pour: haystackFire.pour,
        onIgnite: () => this.ignite(stack), onDone: () => this.alert(controller) }))
    }
  }

  /**
   * The planes' markings: all twelve Do 17 were Croatian, by the German report, so they carry the NDH chequerboard; the
   * Storch wears its own, German ones, as it is loaded. The markings are laid on the first plane of a kind and the
   * others wear the same shapes in the same places, so the batches draw each marking once for all of them.
   */
  markPlanes() {
    const marked = { do17: ['aircraft/dornier-do-17-lowpoly/model.glb', 'ndh'] }
    const laidOn = new Map()
    for (const [i, { kind }] of parkedAircraft.entries()) {
      if (!marked[kind]) continue
      const { mesh } = this.aircraftViewByBody.get(this.aircraft[i])
      const first = laidOn.get(kind)
      if (!first) {
        laidOn.set(kind, { mesh, markings: wearMarkings(mesh, ...marked[kind]) })
        continue
      }
      for (const marking of first.markings) {
        const copy = new Mesh(marking.geometry, marking.material)
        copy.name = marking.name
        copy.userData = { ...marking.userData, ownGeometry: false }
        copy.position.copy(marking.position)
        copy.quaternion.copy(marking.quaternion)
        copy.scale.copy(marking.scale)
        partAt(mesh, pathOf(first.mesh, marking.parent)).add(copy)
      }
    }
  }

  /** A haystack catches: its fire and light grow over `haystackFire.growth` seconds, its fuel can left beside it. */
  ignite(stack) {
    if (stack.startedAt !== null) return
    stack.startedAt = this.session.gameplay.clock.now
    stack.body.takeHit(stack.body.health.current)
    const can = this.fuelCan()
    can.position.set(stack.body.x + 1.6, stack.body.y - stack.body.size.height / 2, stack.body.z)
    this.addMesh(can)
  }

  /** How far each haystack has caught, from 0 to 1. */
  growFires(now) {
    for (const stack of this.haystackFires || []) {
      if (stack.startedAt === null) continue
      stack.growth = Math.min(1, (now - stack.startedAt) / haystackFire.growth)
      stack.light.intensity = haystackFire.light * stack.growth
      stack.view.fire?.mesh.scale.setScalar(.15 + .85 * stack.growth)
    }
  }

  /**
   * Men from Sarajevo come up the road on foot from beyond sight, in two groups, and make for the attackers at once: no
   * lorry brings them, as the level needs none (owner, 2026-12-20).
   */
  sendReinforcements() {
    for (const z of reinforcements.groups) {
      const x = roadAt(z)
      for (let i = 0; i < reinforcements.men; i++) this.alert(this.spawnGuard(x - 4, z - 2 + i * 2))
    }
    this.updateGuards()
    this.ui.showMessage(text.reinforcements)
  }

  fuelCan() {
    return new Airfield('jerry-can').mesh
  }

  /** A patch of maize with rows of instanced plants, each turned its own way. */
  corn({ x, z, width, depth }, heightAt) {
    const placements = []
    for (let dx = -width / 2; dx <= width / 2; dx += cornSpacing.row)
      for (let dz = -depth / 2; dz <= depth / 2; dz += cornSpacing.plant) {
        const px = dx + (Math.random() - .5) * .3, pz = dz + (Math.random() - .5) * .4
        placements.push(new Matrix4().makeRotationY(Math.random() * Math.PI * 2).setPosition(px, heightAt(x + px, z + pz), pz))
      }
    const field = instancedCopies(loadedModel(rurals.corn.model), placements, { castShadow: false })
    field.position.set(x, 0, z)
    return field
  }

  sceneUI() {
    const { score, healthBar } = currentStyleClasses()
    const { current, maximum } = this.player.health
    // the player's health top right, the count top left (owner)
    return /* html */`
      <progress class="progress top-right ${healthBar}" max="${maximum}" value="${current}" aria-label="Health"></progress>
      <div class="top-left ${score}">${text.aircraftLeft}: ${this.aircraft.filter(plane => !plane.dead).length}</div>`
  }

  /**
   * The parked planes drawn as instanced batches, in squares of `aircraftSquare` metres so the camera skips those out of
   * view.
   */
  createAircraftInstances() {
    const squares = new Map()
    const bodyByProxy = new WeakMap()
    const proxyHolder = new Group()
    const proxyOf = (part, matrixWorld, body) => {
      const proxy = new Mesh(part.geometry, part.material)
      matrixWorld.decompose(proxy.position, proxy.quaternion, proxy.scale)
      proxy.userData.look = part.material
      proxy.castShadow = part.castShadow
      proxy.receiveShadow = part.receiveShadow
      proxy.renderOrder = part.renderOrder
      proxyHolder.add(proxy)
      bodyByProxy.set(proxy, body)
      return proxy
    }

    for (const body of this.aircraft) {
      const key = `${Math.floor(body.x / aircraftSquare)} ${Math.floor(body.z / aircraftSquare)}`
      if (!squares.has(key)) squares.set(key, [])
      const parts = squares.get(key)
      const view = this.aircraftViewByBody.get(body)
      this.aircraftBoundsByBody.set(body, new Box3().setFromObject(view.mesh))

      view.mesh.traverse(part => {
        if (!part.isMesh || !part.visible || Array.isArray(part.material) || part.material.transparent) return
        part.updateWorldMatrix(true, false)
        parts.push(proxyOf(part, part.matrixWorld, body))
        part.visible = false
      })
    }

    for (const parts of squares.values())
      for (const { mesh, parts: instances } of new InstancedParts({ parts, scene: this.scene }).sets) {
        this.aircraftInstanceMeshes.push(mesh)
        this.aircraftBodiesByInstance.set(mesh, instances.map(part => bodyByProxy.get(part)))
        mesh.castShadow = instances.some(part => part.castShadow)
        mesh.receiveShadow = instances.some(part => part.receiveShadow)
        mesh.computeBoundingSphere()
        mesh.frustumCulled = true
      }

  }

  update(dt) {
    super.update(dt)
    const { now } = this.session.gameplay.clock
    const shotsFired = this.player.shotsFired > 0 || this.guards.some(guard => guard.shotsFired > 0)
    if (this.session.state === 'running' && shotsFired && !this.alarmed) this.raiseAlarm()
    this.watchShots()
    this.breakLamps()
    this.updateSearchlights(now, dt)
    this.growFires(now)
    this.updateGuards()
    const throwPressed = Boolean(this.playerInput.special)
    if (this.session.state !== 'running' || this.ui.screen || this.ui.outro) return
    if (throwPressed) this.throwMolotov()
    const destroyed = this.aircraft.filter(plane => plane.dead)

    if (destroyed.length && !this.alarmed) this.raiseAlarm()
    if (this.player.dead) return this.lose(text.defeat)
    if (destroyed.length === this.aircraft.length) this.openExit()
    if (this.exitOpen && Math.hypot(this.player.x - exit.x, this.player.z - exit.z) <= exitRadius) this.victory(text.victory)
  }

  /** Where a partisan last fired from, which the searchlights' men turn their beams to. */
  watchShots() {
    this.shotsSeen ??= new Map()
    for (const body of this.guardTargets || [this.player]) {
      const shots = body.shotsFired ?? 0
      if (shots > (this.shotsSeen.get(body) ?? 0)) this.lastShot = { x: body.x, z: body.z }
      this.shotsSeen.set(body, shots)
    }
  }

  /** A shot of the player that hits no one breaks a searchlight whose lamp it passes. */
  breakLamps() {
    const { player } = this
    if (player.shotsFired === this.lampShotsSeen) return
    this.lampShotsSeen = player.shotsFired
    if (player.strike && !player.strike.target) this.searchlights?.breakOn(player.strike)
  }

  /** After the alarm the searchlights search round where the last shot came from. */
  updateSearchlights(now, dt = 0) {
    if (this.alarmed) this.searchlights?.sweep(now, dt, this.lastShot)
  }

  /**
   * Alerted guards go after the nearest living partisan, the player or a comrade, and see him from afar only in the
   * light of a burning haystack or a searchlight's beam.
   */
  updateGuards() {
    if (!this.alarmed) return
    const away = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
    const lit = body => this.searchlights?.lights(body) || (this.haystackFires || []).some(fire => fire.growth > 0 && away(body, fire.body) <= difficulty.fireLightRadius * fire.growth)
    const partisans = (this.guardTargets || [this.player]).filter(body => body.alive)
    for (const controller of this.guardControllers || []) {
      const target = partisans.reduce((nearest, body) =>
        !nearest || away(body, controller.body) < away(nearest, controller.body) ? body : nearest, null)
      if (target) controller.target = target
      controller.sight = target && lit(target) ? difficulty.litGuardSight : difficulty.darkGuardSight
    }
  }

  aimedAircraft() {
    const { eye, aim } = this.player
    const origin = new Vector3(eye.x, eye.y, eye.z)
    const direction = new Vector3(aim.x, aim.y, aim.z).normalize()
    this.scene.updateMatrixWorld(true)
    this.raycaster.set(origin, direction)
    this.raycaster.far = grenades.molotov.distance
    const [hit] = this.raycaster.intersectObjects([...this.aircraftMeshes, ...this.aircraftInstanceMeshes], true)
    if (!hit) return null
    const body = hit.instanceId === undefined
      ? this.aircraftByMesh.get(hit.object)
      : this.aircraftBodiesByInstance.get(hit.object)?.[hit.instanceId]
    if (!body?.alive || this.player.obstacleAt(origin, direction, hit.distance) < hit.distance) return null
    return { body, point: hit.point }
  }

  throwMolotov() {
    if (this.molotovs <= 0) return false
    if (!this.player.alive || this.player.swing || this.player.hurt > 0 || this.molotovHand.grenade.active) return false

    const { eye, aim } = this.player
    const target = this.aimedAircraft()
    this.aimedAircraftBody = target?.body ?? null
    const direction = new Vector3(aim.x, aim.y, aim.z).normalize()
    const maxDistance = grenades.molotov.distance / Math.max(1e-6, Math.hypot(direction.x, direction.z))
    const groundDistance = direction.y < 0 ? -eye.y / direction.y : Infinity
    const distance = Math.min(maxDistance, groundDistance)
    const landing = target ? target.point : {
      x: eye.x + direction.x * distance,
      z: eye.z + direction.z * distance,
    }
    this.molotovHand.throwAt(landing)
    this.player.attack('throw')
    if (this.player.swing?.kind !== 'throw') {
      this.aimedAircraftBody = null
      return false
    }
    this.molotovs--
    return true
  }

  resolveMolotov(point) {
    this.raiseAlarm()
    const target = this.aimedAircraftBody
    this.aimedAircraftBody = null
    this.burn(target, point, this.player)
  }

  /** A Molotov of `source` bursting at `point` sets `target` on fire if it lands on it. */
  burn(target, point, source) {
    if (!target?.alive) return
    const bounds = this.aircraftBoundsByBody.get(target)
    if (point.x < bounds.min.x - .5 || point.x > bounds.max.x + .5
      || point.z < bounds.min.z - .5 || point.z > bounds.max.z + .5) return
    target.takeHit(target.health.current, source)
    if (target.dead) this.sceneAudio.emit('explosion.mp3', {
      profile: 'explosion', spatial: { position: { x: point.x, y: point.y, z: point.z } },
    })
  }

  raiseAlarm() {
    if (this.alarmed) return
    this.alarmed = true
    // the siren wails as the searchlights come on (owner)
    this.siren.sounds[0].play()
    this.updateGuards()
    for (const controller of this.guardControllers || []) this.alert(controller)
    if (this.haystackFires) this.wakeCrew()
    for (const { controller, way } of this.garrisons || [])
      this.controllers.push(new Sortie(controller, { way, onDone: () => this.alert(controller) }))
    this.session.gameplay.after(reinforcements.delay, () => this.sendReinforcements())
  }

  /** A guard roused: he fires from no farther than `guardFireRange`, and goes after the partisans unless he holds a post. */
  /**
   * A sentry holds his post and fires at whoever is in reach, so before the alarm his reach is only as far as he notices
   * a man in the dark; the alarm gives him back his rifle's.
   */
  postSentry(controller) {
    this.sentryReach ??= new Map()
    this.sentryReach.set(controller, controller.body.reach)
    controller.body.reach = difficulty.guardSight
  }

  alert(controller) {
    const reach = this.sentryReach?.get(controller) ?? controller.body.reach
    controller.body.reach = Math.min(reach, difficulty.guardFireRange)
    if (controller.way !== 'defend') controller.set('pursue')
  }

  openExit() {
    if (this.exitOpen) return
    this.exitOpen = true
    this.exitMarker.visible = true
    this.ui.showMessage(text.withdraw)
    this.addMesh(...this.escapeArrows(this.player))
  }

  /** The points from `from` to the exit, turning round whatever blocks the straight way. */
  escapeRoute(from) {
    return [{ x: from.x, z: from.z }, ...this.escapeWays.route(from, exit) ?? [], exit]
  }

  /**
   * Glowing arrows on the ground from `from` the way to the exit, as the night hides the maize by the road, each
   * pointing along its leg of the route.
   */
  escapeArrows(from) {
    const { length, gap } = escapeArrow
    const outline = new Shape()
      .moveTo(length / 2, 0).lineTo(-length / 2, length / 2).lineTo(-length / 4, 0).lineTo(-length / 2, -length / 2).closePath()
    const geometry = new ShapeGeometry(outline).rotateX(-Math.PI / 2)
    const route = this.escapeRoute(from)
    const legs = route.slice(1).map((to, i) => {
      const start = route[i], dx = to.x - start.x, dz = to.z - start.z
      return { start, dx, dz, distance: Math.hypot(dx, dz) }
    })
    const total = legs.reduce((sum, { distance }) => sum + distance, 0)
    const arrows = []
    let along = gap / 2, legStart = 0
    for (const { start, dx, dz, distance } of legs) {
      for (; along < legStart + distance && along < total - exitRadius; along += gap) {
        const share = (along - legStart) / distance
        const x = start.x + dx * share, z = start.z + dz * share
        const arrow = new Mesh(geometry, this.markerMaterial)
        arrow.position.set(x, this.heightAt(x, z) + .05, z)
        // a turn of r about y lays the arrow's x along (cos r, -sin r)
        arrow.rotation.y = Math.atan2(-dz, dx)
        arrows.push(arrow)
      }
      legStart += distance
    }
    return arrows
  }
}
