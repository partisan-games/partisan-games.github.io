import Stage3D from '../Stage3D.js'
import modelStatistics from '/data/modelStatistics.json' with { type: 'json' }
import Dummy from '../Dummy.js'
import { playerControls } from '../playerControls.js'
import * as flyingFortressModule from '/core3d/actor/aircraft/FlyingFortress.js'
import * as liberatorModule from '/core3d/actor/aircraft/Liberator.js'
import * as mitchellModule from '/core3d/actor/aircraft/Mitchell.js'
import * as spitfireModule from '/core3d/actor/aircraft/Spitfire.js'
import * as messerschmittModule from '/core3d/actor/aircraft/Messerschmitt.js'
import { aircraft as aircraftPool } from '/core3d/actor/aircraft/ww2Aircraft.js'
import { outOfWar } from '../outOfWar.js'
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
import { makePreviewCharacter as makeCharacter } from '/core3d/actor/characters/makeCharacter.js'
import * as cannonModule from '/core3d/actor/derived/Cannon.js'
import * as mortarModule from '/core3d/actor/artillery/MortarCrew.js'
import Crew, { models as crewModels, soleGunner } from '/core3d/actor/artillery/Crew.js'
import { meshModel as lowpolyGerman, dressOf as lowpolyDress } from '/core3d/actor/derived/ww2/GermanLowpoly.js'
import GunHit from '/core3d/actor/artillery/GunHit.js'
import FieldGunDamage from '/core3d/actor/artillery/FieldGunDamage.js'
import { flightInPlace } from './helpers.js'
import controlSurfaces from '/core3d/actor/aircraft/controlSurfaces.js'
import { gunSounds } from '/core/actor/gunSounds.js'

/** Seconds the loaded field gun waits before it recoils. */
const firingPause = 1
/**
 * How the bomber's stand-in fighter circles it: radians a second, and how far ahead and behind, above and below, and
 * to either side it goes, in metres.
 */
const circling = { turn: .4, ahead: 40, above: 25, across: 15 }

/**
 * A gun's crew, its add-on (owner): put on the gun's figure as chosen, of the group `posada`, so one crew at a time.
 * The story keeps on the figure how each crew is made, `userData.crews`, by the accessory's id; taken off, it is gone.
 */
const crewAccessory = (id, name, models) => ({ id, name, group: 'posada', models, put: mesh => mesh.userData.crews[id]() })

/** The gun's one German, as in Kraljevo (owner): the low poly rifleman kneeling at its trail, who falls with it. */
const germanCrewman = { ...lowpolyGerman, animDict: { dead: 'Rifle Death' } }
const germanStations = [{ ...soleGunner, look: { model: germanCrewman, dress: lowpolyDress() } }]
/** Seconds between the shots the German gunner braces for. */
const germanPause = 2

const fieldGunCrews = [crewAccessory('partizanska-posada', 'Partizanska posada', crewModels),
  crewAccessory('nemacka-posada', 'Nemačka posada', [germanCrewman])]

/**
 * The field gun of Battle for Jablanica and of the siege of Kraljevo, facing the camera's right; it does not fire a
 * shell here. Its crew is an add-on: the Partisans' two load it, and a second after the round is in it recoils, again
 * and again while it stands; destroyed, it lies broken and charred, and they, whom only a hit on the crew brings down,
 * kneel on beside the wreck. The Germans' one braces at each shot and falls with the gun.
 */
const fieldGun = async stage => {
  await requestModels(cannonModule.models)
  const { body, model } = makeCharacter(cannonModule.description, { yaw: Math.PI / 2 })
  const hit = new GunHit(body, model.mesh, { detailed: true })
  const damage = new FieldGunDamage(body, model.mesh)
  let drill = null
  const partisans = () => {
    const crew = new Crew(model.mesh)
    let loading = true, sinceReady = 0, wrecked = false
    drill = { crew, update(dt) {
      // The crew remains independent when the carriage collapses.
      if (body.dead && !wrecked) {
        wrecked = true
        loading = false
        for (const { mesh } of crew.members) stage.scene.attach(mesh)
      }
      crew.update(dt, 0, loading)
      if (!crew.ready || body.dead) return
      loading = false
      sinceReady += dt
      if (sinceReady < firingPause) return
      crew.fired()
      sinceReady = 0
      loading = true
    } }
    return crew.members.map(({ mesh }) => mesh)
  }
  const germans = () => {
    const crew = new Crew(model.mesh, { positions: germanStations, fallModel: germanCrewman })
    let sinceShot = 0
    drill = { crew, update(dt) {
      for (const member of crew.members)
        if (body.dead && member.health.alive) crew.hit(member, member.health.current, stage.scene)
      sinceShot += dt
      if (body.alive && sinceShot >= germanPause) {
        crew.brace()
        sinceShot = 0
      }
      crew.update(dt, 0)
    } }
    return crew.members.map(({ mesh }) => mesh)
  }
  model.mesh.userData.crews = { 'partizanska-posada': partisans, 'nemacka-posada': germans }
  // a crew taken off is drilled no more
  const drilling = {
    get crew() {
      return drill?.crew
    },
    update: dt => drill?.crew.members.some(({ mesh }) => mesh.parent) && drill.update(dt),
  }
  // added with the gun, as a stage given only objects without a mesh hands three.js nothing to add; the drill goes
  // before the gun's model, so the crew is off a destroyed gun before the model draws it as a wreck
  stage.add(body, drilling, model, hit, { update: dt => damage.update(dt), end: () => damage.end() })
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
  const description = look?.model ? { ...plane.description, model: look.model } : plane.description
  await requestModels(look?.model ? [look.model] : plane.models)
  const place = { x: 0, z: -12 }
  const standIn = new Dummy({ x: 30, y: 25, z: -110, size: { length: 20, height: 5, width: 30 } })
  const { body, model, guns } = makeInterceptor(description,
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
  await requestModels(plane.models)
  const { body, model } = makeWarplane(plane.description, { clock: stage.session.clock, height: 20, limit: 10, z: -12 })
  body.setState('idle')
  // its game moves the world past it
  flightInPlace(stage, body, { move: () => body.speed, land: () => body.speed })
  if (looks) {
    stage.setLook = await looks(model.mesh, stage.session.scope)
    stage.setLook(look)
  }
  const guns = new GunTurrets({ plane: body, clock: stage.session.clock, turrets: plane.description.turrets })
  stage.add(body, model, guns, new ProjectilesModel(guns, { shotSound: gunSounds.aircraftGun.shot }))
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
  await requestModels([model])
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

const pooledBombers = new Set(['ju-88', 'b-25-lowpoly', 'he-111', 'he-111-b', 'ju-87-lowpoly', 'he-70', 'do-17', 'c-47', 'halifax', 'blenheim-iv', 'dfs-230',
  'sm-79', 'ju-86', 'w-34', 'a-20', 'b-26'])

export const aircraft = [
  { id: 'bombarder-b-17-3d', name: 'Boeing B-17 Flying Fortress', block: warplaneModule, stage: Stage3D,
    create: bomber(flyingFortressModule) },
  { id: 'bombarder-b-24-3d', name: 'Consolidated B-24 Liberator', block: warplaneModule, stage: Stage3D,
    model: liberatorModule.description.model,
    looks: liberatorModule.looks, create: bomber(liberatorModule, liberatorModule.paint) },
  { id: 'bombarder-b-25-3d', name: 'North American B-25 Mitchell', block: warplaneModule, stage: Stage3D,
    looks: mitchellModule.looks, create: bomber(mitchellModule, mitchellModule.paint) },
  { id: 'lovac-bf-109-3d', name: 'Messerschmitt Bf 109',
    block: interceptorModule, stage: Stage3D,
    create: fighter(messerschmittModule) },
  { id: 'lovac-spitfire-3d', name: 'Supermarine Spitfire', block: interceptorModule,
    stage: Stage3D, create: fighter(spitfireModule) },
  // the planes of the pool, for games to fly (owner, 2026-12-03)
  ...Object.entries(aircraftPool).filter(([id, { name }]) => !outOfWar(id, name)).map(([id, plane]) => ({ id: `${id}-3d`, name: plane.name,
    model: plane.description.model,
    block: interceptorModule, stage: Stage3D,
    ...plane.looks && { looks: plane.looks },
    create: fighter(plane),
    bomber: pooledBombers.has(id) })),
]

export const artillery = [
  // one gun, the Partisans' in Jablanica and the Germans' in the siege of Kraljevo, either crew its add-on (owner)
  { id: 'poljski-top-3d', name: 'Poljski top', model: cannonModule.model, block: cannonModule, stage: Stage3D,
    intro: modelStatistics['field-gun-75'].description, accessories: fieldGunCrews, create: fieldGun },
  { id: 'minobacac-81-3d', name: 'Italijanski minobacač', intro: modelStatistics['mortar-81'].description,
    block: mortarModule, stage: Stage3D, accessories: [crewAccessory('posada', 'Posada', [])], create: async stage => {
      await requestModels(mortarModule.models)
      const block = new mortarModule.default()
      block.mesh.rotation.y = .95
      // its crew stands by, off the mortar until it is put on
      const members = block.members.map(({ mesh }) => mesh)
      for (const mesh of members) mesh.removeFromParent()
      block.mesh.userData.crews = { posada: () => {
        block.mesh.add(...members)
        return members
      } }
      stage.add(block)
      return block
    } },
]

export const towers = [
  { id: 'kula-3d', name: 'Topovska kula', block: towerModule, stage: Stage3D, create: gunTower(towerModel),
    catalogGroup: ['Scenografija', 'Građevine'] },
  { id: 'kula-lowpoly-3d', name: 'Topovska kula lowpoly', block: towerModule, stage: Stage3D, create: gunTower(towerLowpolyModel),
    catalogGroup: ['Scenografija', 'Građevine'] },
]
