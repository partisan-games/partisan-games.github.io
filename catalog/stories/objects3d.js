import { gameTitles } from '/games.js'
import { Group } from 'three'
import Stage3D from '../Stage3D.js'
import modelStatistics from '/data/modelStatistics.json' with { type: 'json' }
import Dummy from '../Dummy.js'
import { playerControls } from '../playerControls.js'
import * as flyingFortressModule from '/core3d/aircraft/derived/FlyingFortress.js'
import * as liberatorModule from '/core3d/aircraft/derived/Liberator.js'
import * as mitchellModule from '/core3d/aircraft/derived/Mitchell.js'
import { do17NdhLooks, mitchellLooks } from '/core3d/actor/aircraft/bomberLooks.js'
import { liberatorLooks } from '/core3d/actor/aircraft/liberatorLooks.js'
import * as spitfireModule from '/core3d/aircraft/derived/Spitfire.js'
import * as messerschmittModule from '/core3d/aircraft/derived/Messerschmitt.js'
import { inCatalog } from '../outOfWar.js'
import { aircraft as aircraftPool } from '/core3d/aircraft/derived/ww2Aircraft.js'
import * as towerModule from '/core/gameplay/bodies/buildings/Tower.js'
import * as warplaneModule from '/core/gameplay/bodies/aircraft/Warplane.js'
import * as interceptorModule from '/core/gameplay/bodies/aircraft/Interceptor.js'
import GunTurrets from '/core/gameplay/bodies/aircraft/GunTurrets.js'
import WarplaneKeys from '/core/gameplay/controllers/WarplaneKeys.js'
import { inputLayouts } from '/core/io/inputLayouts.js'
import { requestModels, loadedModel } from '/core3d/assets/models.js'
import makeWarplane from '/core3d/actor/aircraft/makeWarplane.js'
import makeInterceptor from '/core3d/actor/aircraft/makeInterceptor.js'
import ProjectilesModel from '/core3d/actor/ProjectilesModel.js'
import BuildingModel from '/core3d/actor/buildings/BuildingModel.js'
import { towerLowpolyModel, towerModel } from '/core3d/actor/buildings/buildingModels.js'
import { modelSize } from '/core3d/actor/characters/CharacterModel.js'
import makeCharacter from '/core3d/actor/characters/makeCharacter.js'
import * as cannonModule from '/core3d/actor/derived/Cannon.js'
import * as mortarModule from '/core3d/actor/artillery/MortarCrew.js'
import Crew, { models as crewModels, stations } from '/core3d/actor/artillery/Crew.js'
import { description as germanRifleman } from '/core3d/actor/derived/ww2/GermanSoldier.js'
import GunHit from '/core3d/actor/artillery/GunHit.js'
import FieldGunDamage from '/core3d/actor/artillery/FieldGunDamage.js'
import EnemyGun, * as enemyGunModule from '/core3d/actor/artillery/EnemyGun.js'
import EnemyGunModel from '/core3d/actor/artillery/EnemyGunModel.js'
import { flightInPlace } from './helpers.js'
import controlSurfaces from '/core3d/actor/aircraft/controlSurfaces.js'

/** Seconds the loaded field gun waits before it recoils. */
const firingPause = 1
/**
 * How the bomber's stand-in fighter circles it: radians a second, and how far ahead and behind, above and below, and
 * to either side it goes, in metres.
 */
const circling = { turn: .4, ahead: 40, above: 25, across: 15 }

/** A gun's crew shown or not, a look of the gun (owner, 2026-12-04). */
const crewLooks = [{ id: 'sa-posadom', name: 'Sa posadom', value: true }, { id: 'bez-posade', name: 'Bez posade', value: false }]
const fieldGunLooks = [{ id: 'bez-posade', name: 'Bez posade', value: false },
  { id: 'partizanska-posada', name: 'Partizanska posada', value: true },
  { id: 'nemacka-posada', name: 'Nemačka posada', value: 'german', block: enemyGunModule }]

/** Shows the crew `members` as the look `shown` says, and again on each other look, on the same gun. */
function optionalCrew(stage, members, shown) {
  const show = value => {
    for (const { mesh } of members) mesh.visible = value !== false
  }
  show(shown)
  stage.setLook = show
}

/**
 * The field gun of Battle for Jablanica with its crew, facing the camera's right; it does not fire a shell here. Here
 * its health is the gun's own, not its crew's as in the game: destroyed, it lies broken and charred, and its crew,
 * whom only a hit on the crew brings down, kneels on beside the wreck.
 */
const fieldGun = async(stage, _way, crewShown) => {
  await requestModels([...cannonModule.models, ...crewModels], { parallelAnimations: true })
  const { body, model } = makeCharacter(cannonModule.description, { yaw: Math.PI / 2 })
  const hit = new GunHit(body, model.mesh, { detailed: true })
  const damage = new FieldGunDamage(body, model.mesh)
  // the crew loads, and a second after the round is in the gun recoils, again and again while it stands
  const drill = { crew: new Crew(model.mesh), loading: true, sinceReady: 0, update(dt) {
    // The crew remains independent when the carriage collapses.
    if (body.dead && !this.wrecked) {
      this.wrecked = true
      this.loading = false
      for (const { mesh } of this.crew.members) stage.scene.attach(mesh)
    }
    this.crew.update(dt, 0, this.loading)
    if (!this.crew.ready || body.dead) return
    this.loading = false
    this.sinceReady += dt
    if (this.sinceReady < firingPause) return
    this.crew.fired()
    this.sinceReady = 0
    this.loading = true
  } }
  // added with the gun, as a stage given only objects without a mesh hands three.js nothing to add; the drill goes
  // before the gun's model, so the crew is off a destroyed gun before the model draws it as a wreck
  stage.add(body, drill, model, hit, { update: dt => damage.update(dt), end: () => damage.end() })
  optionalCrew(stage, drill.crew.members, crewShown)
  return body
}

/**
 * What the keys steer for a plane of `model` and `body`: a model with control surfaces of its own stays still and the
 * keys only deflect them, as they are small beside a turn of the whole plane (owner); any other plane is steered itself.
 */
function steeredBy(stage, model, body) {
  const stick = { steering: { across: 0, climb: 0 } }
  const surfaces = controlSurfaces(model.mesh, stick)
  if (!surfaces) return body
  stage.controllers.push(surfaces)
  return {
    steer: command => {
      stick.steering = command
    },
    get landing() {
      return body.landing
    },
  }
}

/**
 * A fighter of `plane`'s module flying on in place, as the bombers do, at an unseen stand-in for the bomber ahead of it and off to its side:
 * attacking, it turns at the stand-in and fires when it has it in its sights, pulling away or flown it stays in place;
 * moving, it flies on across the stage; landing, it glides down and rolls to a stop; shot down, it falls.
 */
const fighter = (plane, looks) => async(stage, _way, look) => {
  await requestModels(plane.models, { parallelAnimations: true })
  const place = { x: 0, z: -12 }
  const standIn = new Dummy({ x: 30, y: 25, z: -110, size: { length: 20, height: 5, width: 30 } })
  const { body, model, guns } = makeInterceptor(plane.description,
    { target: standIn, clock: stage.session.clock, ...place, y: 20 })
  stage.add(body, model, guns)
  if (looks) {
    stage.setLook = await looks(model.mesh, stage.session.scope)
    stage.setLook(look)
  }
  // at rest it flies on, holding its fire until told, by Space or its attack button
  body.setState('idle')
  flightInPlace(stage, body, {}, ['attack', 'extend', 'flown'])
  const steered = steeredBy(stage, model, body)
  // the game's keys fly it as the warplanes are flown: Space fires its guns and Enter drops a bomb, if it carries any
  const trigger = { set firing(on) {
    if (on) body.fire()
  } }
  playerControls(stage, input => new WarplaneKeys(steered, input, { bombKey: inputLayouts.warplane.bombKey, guns: trigger,
    release: () => body.bombs && body.dropBomb() }), inputLayouts.warplane)
  return body
}

/**
 * A bomber of Ratweek, of `plane`'s module, over the stage, flying on in place, flown with the game's own controls: the arrows steer it,
 * Space, held, fires its guns and Enter drops a bomb, on the keyboard or the buttons on the screen. Its guns fire at an unseen
 * stand-in for a fighter circling it, ahead, above and behind in turn, so each turret's arc shows.
 */
const bomber = (plane, looks) => async(stage, _way, look) => {
  await requestModels(plane.models, { parallelAnimations: true })
  const { body, model } = makeWarplane(plane.description, { clock: stage.session.clock, height: 20, limit: 10, z: -12 })
  body.setState('idle')
  // its game moves the world past it
  flightInPlace(stage, body, { move: () => body.speed, land: () => body.speed })
  if (looks) {
    stage.setLook = await looks(model.mesh, stage.session.scope)
    stage.setLook(look)
  }
  const guns = new GunTurrets({ plane: body, clock: stage.session.clock, turrets: plane.description.turrets })
  stage.add(body, model, guns, new ProjectilesModel(guns, { shotSound: 'aircraft-gun.mp3' }))
  const steered = steeredBy(stage, model, body)
  playerControls(stage, input => new WarplaneKeys(steered, input, { bombKey: inputLayouts.warplane.bombKey, guns,
    release: () => body.dropBomb() }), inputLayouts.warplane)
  const fighter = new Dummy({ size: { length: 9, height: 3, width: 10 } })
  guns.targets.push(fighter)
  let around = 0
  stage.controllers.push({ update(dt) {
    around += dt * circling.turn
    Object.assign(fighter, { x: body.x + Math.sin(around * 2) * circling.across,
      y: body.y + Math.sin(around) * circling.above, z: body.z - Math.cos(around) * circling.ahead })
  } })
  return body
}

/** The tower of `model` in the middle with its gun on top, firing at an unseen stand-in beside it that never falls. */
const gunTower = model => async stage => {
  await requestModels([model], { parallelAnimations: true })
  const mesh = loadedModel(model)
  const size = modelSize(mesh)
  const body = new towerModule.default({ clock: stage.session.clock, size, y: size.height / 2 })
  body.targets.push(new Dummy({ x: body.x + size.height * .6, y: body.muzzle.y * .85, z: body.z }))
  stage.add(body, new BuildingModel(body, { mesh }))
  return body
}

/**
 * The bombers of the pool, the dive and fast ones too, and the transport, which the catalogue compares with bombers, not
 * fighters.
 */
/** The games that fly a plane of the pool. */
const pooledGames = { 'bf-109-e3': 'ostrelj', 'bf-109-lowpoly': 'ratweek' }

/** The markings a plane of the pool can carry besides its own, and what paints them on. */
const pooledLooks = {
  'do-17': { looks: [{ id: 'luftwaffe', name: 'Luftwaffe', value: false }, { id: 'ndh', name: 'NDH', value: true }],
    paint: do17NdhLooks },
}

const pooledBombers = new Set(['ju-88', 'b-25-lowpoly', 'he-111', 'he-111-b', 'ju-87-lowpoly', 'he-70', 'do-17', 'c-47'])

export const aircraft = [
  { id: 'bombarder-b-17-3d', name: 'B-17 Flying Fortress', game: gameTitles('ratweek'), block: warplaneModule, stage: Stage3D,
    create: bomber(flyingFortressModule) },
  { id: 'bombarder-b-24-3d', name: 'B-24 Liberator', game: gameTitles('ratweek'), block: warplaneModule, stage: Stage3D,
    looks: [{ id: 'pixel-art', name: 'Pixel art', value: true }, { id: 'original', name: 'Osnovna' }],
    create: bomber(liberatorModule, liberatorLooks) },
  { id: 'bombarder-b-25-3d', name: 'B-25 Mitchell', game: gameTitles('ratweek'), block: warplaneModule, stage: Stage3D,
    looks: [{ id: 'pixel-art', name: 'Pixel art', value: true }, { id: 'original', name: 'Osnovna' }],
    create: bomber(mitchellModule, mitchellLooks) },
  { id: 'lovac-bf-109-3d', name: 'Bf 109',
    game: 'Zajednička biblioteka', block: interceptorModule, stage: Stage3D,
    create: fighter(messerschmittModule) },
  { id: 'lovac-spitfire-3d', name: 'Spitfire', game: 'Zajednička biblioteka', block: interceptorModule,
    stage: Stage3D, create: fighter(spitfireModule) },
  // the planes of the pool, for games to fly (owner, 2026-12-03)
  ...Object.entries(aircraftPool).filter(inCatalog).map(([id, plane]) => ({ id: `${id}-3d`, name: plane.name,
    game: pooledGames[id] ? gameTitles(pooledGames[id]) : 'Zajednička biblioteka',
    block: interceptorModule, stage: Stage3D, looks: pooledLooks[id]?.looks, create: fighter(plane, pooledLooks[id]?.paint),
    bomber: pooledBombers.has(id) })),
]

const germanCrewman = { ...germanRifleman.model, animDict: { dead: 'Crouch Death' } }

/** The crew demonstrates the drill in the catalog. The gun's target stays outside the preview. */
const germanGun = async(stage, _way, crewShown) => {
  await requestModels([...cannonModule.models, cannonModule.hitModel, cannonModule.wreckModel, germanCrewman], { parallelAnimations: true })
  const visual = loadedModel(cannonModule.models[0]).clone(true)
  const damaged = loadedModel(cannonModule.hitModel).clone(true)
  const wreck = loadedModel(cannonModule.wreckModel).clone(true)
  const crewFrame = new Group()
  const mesh = new Group().add(visual, damaged, wreck, crewFrame)
  stage.scene.add(mesh)
  const crew = new Crew(crewFrame, { elevation: visual.getObjectByName('Elevation'),
    positions: stations.map(station => ({ ...station, model: germanCrewman })), fallModel: germanCrewman })
  // Place the off-camera target straight ahead of the gun's resting heading.
  const target = { x: 0, y: 1, z: 30, mesh: null, alive: true, takeHit: () => {} }
  const gun = new EnemyGun({ x: 0, z: 0, target, world: { rigidBodies: [] }, clock: stage.session.clock, firstShot: 0, mesh,
    canFire: () => crew.ready })
  gun.setState('idle')
  const model = new EnemyGunModel(gun, { visual, damaged, wreck })
  model.update(0)
  const drill = { crew, shots: 0, hits: 0, update(dt) {
    crewFrame.rotation.y = visual.rotation.y
    crewFrame.visible = gun.state !== 'wreck'
    if (gun.state === 'dead')
      for (const member of crew.members)
        if (member.health.alive) crew.hit(member, member.health.current, crewFrame)
    if (gun.shotsFired !== this.shots) crew.fired()
    else if (gun.alive && gun.hitsTaken !== this.hits) crew.brace()
    this.shots = gun.shotsFired
    this.hits = gun.hitsTaken
    crew.update(dt, 0, gun.state === 'attack')
  } }
  drill.update(0)
  stage.add(gun, model, drill)
  optionalCrew(stage, crew.members, crewShown)
  return gun
}

export const artillery = [
  // one gun, the Partisans' in Jablanica and the Germans' in the siege of Kraljevo: its German crew is another actor
  { id: 'poljski-top-3d', name: 'Poljski top', game: gameTitles('jablanica', 'kraljevo'), block: cannonModule, stage: Stage3D,
    intro: modelStatistics['field-gun-75'].description, looks: fieldGunLooks,
    create: (stage, way, crew) => crew === 'german' ? germanGun(stage, way, true) : fieldGun(stage, way, crew) },
  { id: 'minobacac-81-3d', name: 'Italijanski minobacač', game: gameTitles('jablanica'), intro: modelStatistics['mortar-81'].description,
    block: mortarModule, stage: Stage3D, looks: crewLooks, create: async(stage, _way, crewShown) => {
      await requestModels(mortarModule.models, { parallelAnimations: true })
      const block = new mortarModule.default()
      block.mesh.rotation.y = .95
      stage.add(block)
      optionalCrew(stage, block.members, crewShown)
      return block
    } },
]

export const towers = [
  { id: 'kula-3d', name: 'Topovska kula', game: gameTitles('ratweek', 'rajlovac'), block: towerModule, stage: Stage3D, create: gunTower(towerModel),
    catalogGroup: ['Scenografija', 'Zgrade'] },
  { id: 'kula-lowpoly-3d', name: 'Topovska kula lowpoly', game: 'Zajednička biblioteka', block: towerModule, stage: Stage3D, create: gunTower(towerLowpolyModel),
    catalogGroup: ['Scenografija', 'Zgrade'] },
]
