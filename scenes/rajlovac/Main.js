import Scene3D from '/core/Scene3D.js'
import { Box3, CylinderGeometry, DoubleSide, Fog, Group, LinearFilter, Mesh, MeshBasicMaterial, PlaneGeometry, Raycaster, RingGeometry, SpotLight, SRGBColorSpace, Vector3 } from 'three'
import { skyGradients } from '/core/constants.js'
import { createMoon, hemLight } from '/core3d/light.js'
import { createTexture, sample, getEmptyCoords } from '/core3d/helpers.js'
import { fpsControls } from '/ui/Controls.js'
import { icons, iconImages } from '/core/io/icons.js'
import { assets, isTouchScreen } from '/config.js'
import { createAirport } from '/core3d/city.js'
import { loadModel } from '/core3d/loaders.js'
import { aircraft as aircraftModels } from '/core3d/aircraft/derived/ww2Aircraft.js'
import { description as germanSoldier } from '/core3d/actor/derived/ww2/GermanSoldier.js'
import withClips, { guardClips, modelsOf } from '/core3d/actor/characters/withClips.js'
import { requestModels, loadedModel } from '/core3d/assets/models.js'
import { createPlayerBox } from '/core3d/geometry/index.js'
import Character from '/core/gameplay/bodies/characters/Character.js'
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
import BuildingModel from '/core3d/actor/buildings/BuildingModel.js'
import { rurals } from '/core3d/actor/buildings/Rural.js'
import airfieldMarkings, { runway } from './airfieldMarkings.js'
import MolotovView from './MolotovView.js'
import { texts } from '/scenes/texts.js'
import { toughness } from '/core/gameplay/durability.js'
import { groundedAircraftOrigin, parkedAircraft } from './aircraftLayout.js'
import { createRajlovacTerrain } from './terrain.js'
import InstancedParts from '/core3d/assets/InstancedParts.js'
import fpsControlChoice from '/scenes/fpsControlChoice.js'
import { fpsTouchButtons } from '/scenes/fpsTouchButtons.js'
import seesAtEyeHeight from './seesAtEyeHeight.js'

const text = texts.rajlovac

const mapSize = 200
const molotovCount = parkedAircraft.length * 2 // One bottle per target and one spare for a miss.
const retreatDuration = 60
const exit = { x: 0, z: 85 }
const exitRadius = 5
const playerStart = { x: 0, z: -115 }
const haystackPositions = [[-96, -70], [-97, 5], [-84, 84]]
const barricadePositions = [
  { x: -18, z: -96, rotation: 0 },
  { x: 18, z: -50, rotation: Math.PI / 2 },
  { x: -18, z: -16, rotation: 0 },
  { x: 16, z: 38, rotation: Math.PI / 2 },
]
const difficulty = { guardCount: 4, guardSight: 12, alertedGuardSight: 100, guardFireRange: 80, playerSafeDistance: 24 }
const staticAircraftModel = model => ({ ...model, mergeStill: true })
const aircraftByKind = {
  do17: { model: staticAircraftModel(aircraftModels['do-17'].description.model) },
  ju87: { model: staticAircraftModel(aircraftModels['ju-87-2'].description.model) },
  storch: { model: staticAircraftModel(aircraftModels.storch.description.model) },
}

function runwaySurface() {
  const texture = createTexture({ file: 'terrain/asphalt.jpg' })
  texture.repeat.set(2, 22)
  texture.colorSpace = SRGBColorSpace
  texture.magFilter = LinearFilter
  texture.anisotropy = 8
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

/** Generic guards, without presenting the mixed garrison as one uniform or a historical headcount. */
const guards = [germanSoldier].map(description => withClips(description, guardClips))

function searchlight(scene, x, z, phase) {
  const light = new SpotLight(0xffe6c3, 0, 135, Math.PI / 8, .7, 2)
  light.position.set(x, 10.5, z)
  light.castShadow = false
  scene.add(light, light.target)
  return { light, phase }
}

export default class FpsAirportScene extends Scene3D {
  constructor() {
    super({
      usePointerLock: true,
      canvasBackground: skyGradients.night,
      controlKeys: { ...fpsControls, [keys.crouch.label]: uiTexts.controls.sneak, [keys.special.label]: uiTexts.controls.grenade },
      intro: text.intro,
      reportText: text.report,
      controlModeChoice: fpsControlChoice(),
    })
  }

  async init() {
    const aircraftToLoad = Object.values(aircraftByKind).map(({ model }) => model)
    await requestModels([...aircraftToLoad, rurals.haystack.model, ...barricadeModels, ...modelsOf(guards)])
    this.scene.fog = new Fog(0x263244, 120, 420)
    hemLight({ scene: this.scene, skyColor: 0xc9d9f2, groundColor: 0x5c5962, intensity: 2.2 })
    this.sceneAudio.output.preload('explosion.mp3')
    const { ground, heightAt } = await createRajlovacTerrain(playerStart, exit)
    const runwayMesh = runwaySurface()
    this.solids = []

    this.guards = []
    const playerSolids = [ground]
    const world = {
      ...worldQueries(playerSolids),
      groundAt: heightAt,
      isBlocked: worldQueries(this.solids).isBlocked,
    }
    this.playerInput = new Input({ ...inputLayouts.firstPerson,
      ...isTouchScreen && { buttonDict: { ...fpsTouchButtons,
        crouch: icons.sneak,
        special: `<img src="${assets.images}${iconImages.molotov}" alt="Molotovljev koktel" width="40" height="40">` } },
      ...this.controlMode && { mode: this.controlMode } })
    this.controlInput = this.playerInput
    this.player = new Character({ ...playerStart, size: { length: .4, height: 1.78, width: .4 }, gun: firearmOf('mauserM24'), jumping: 'fly',
      actions: { attack: .3, throw: 1.6 }, strikeHeight: .82, crouch: true, targets: this.guards, ...world })
    this.player.face({ x: 0, z: 0 })
    this.touchLook = new TouchLook(this.player, { onTap: () => this.playerInput.queueTapAttack() })
    if (this.controlMode) this.setControlMode(this.controlMode)
    this.controllers.push(new CharacterKeys(this.player, this.playerInput), new MouseLook(this.player), this.touchLook)
    const playerModel = new CharacterModel(this.player, { mesh: createPlayerBox({ visible: false }), attackSound: 'rifle.mp3' })
    this.audioPlayer = () => playerModel
    this.add(this.player, playerModel, new FirstPersonView(this.player, { camera: this.camera }))
    this.molotovs = molotovCount
    this.exitDeadline = null
    this.alarmed = false
    this.aimedAircraftBody = null
    this.raycaster = new Raycaster()
    this.aircraftMeshes = []
    this.aircraftByMesh = new WeakMap()
    this.aircraftViewByBody = new Map()
    this.aircraftInstanceMeshes = []
    this.aircraftBodiesByInstance = new Map()
    this.aircraftBoundsByBody = new Map()
    this.searchlights = [searchlight(this.scene, 75, 0, 0), searchlight(this.scene, 75, -25, Math.PI)]
    const markerMaterial = new MeshBasicMaterial({ color: 0xf0cd67, side: DoubleSide, transparent: true, opacity: .85, depthWrite: false })
    this.exitMarker = new Mesh(new RingGeometry(4.5, 5, 32), markerMaterial)
    this.exitMarker.rotation.x = -Math.PI / 2
    const exitHeight = heightAt(exit.x, exit.z)
    this.exitMarker.position.set(exit.x, exitHeight + .04, exit.z)
    this.exitMarker.visible = false
    this.exitBeacon = new Mesh(new CylinderGeometry(.25, .65, 18, 8),
      new MeshBasicMaterial({ color: 0xf0cd67, transparent: true, opacity: .28, depthWrite: false }))
    this.exitBeacon.position.set(exit.x, exitHeight + 9, exit.z)
    this.exitBeacon.visible = false
    this.addMesh(this.exitMarker, this.exitBeacon)

    // The German report's generic "Ju" and courier types use available model approximations.
    const toughnessOf = { do17: 'bomber', ju87: 'diveBomber', storch: 'lightPlane' }
    const park = (kind, x, z) => {
      const { model } = aircraftByKind[kind]
      const mesh = loadedModel(model), size = modelSize(mesh)
      const body = new Building({ kind: 'aircraft', ...toughness(toughnessOf[kind]), size, x, z,
        y: heightAt(x, z) + size.height / 2 })
      const view = new BuildingModel(body, { mesh, origin: groundedAircraftOrigin(mesh, size.height), smokyChance: .5 })
      view.mesh.traverse(part => this.aircraftByMesh.set(part, body))
      this.aircraftMeshes.push(view.mesh)
      this.aircraftViewByBody.set(body, view)
      this.add(body, view)
      return body
    }
    this.aircraft = parkedAircraft.map(({ kind, x, z }) => park(kind, x, z))

    const airport = createAirport()
    airport.translateX(75)
    airport.rotateY(Math.PI * .5)
    placeOnTerrain(airport, heightAt)

    const airport2 = airport.clone()
    airport2.translateX(25)
    placeOnTerrain(airport2, heightAt)

    const bunker = await loadModel({ file: 'building/bunker.fbx', size: 3, texture: 'terrain/concrete.jpg' })
    bunker.position.set(75, heightAt(75, 25), 25)

    const haystacks = haystackPositions.map(([x, z]) => {
      const mesh = loadedModel(rurals.haystack.model), size = modelSize(mesh)
      const body = new Building({ size, x, z, y: heightAt(x, z) + size.height / 2 })
      const view = new BuildingModel(body, { mesh, smokyChance: 0 })
      this.add(body, view)
      return view.mesh
    })
    const barricades = barricadePositions.map(({ x, z, rotation }) => {
      const { mesh } = new Barricade()
      mesh.position.set(x, heightAt(x, z), z)
      mesh.rotation.y = rotation
      return mesh
    })

    this.solids.push(airport, airport2, bunker, ...haystacks, ...barricades)
    this.addMesh(...barricades)
    playerSolids.push(...this.solids)
    const half = mapSize / 2
    const bounds = { min: { x: -half, z: -half }, max: { x: half, z: half } }
    this.scene.updateMatrixWorld(true)
    const occupied = [...this.solids, ...this.aircraftMeshes].map(mesh => {
      mesh.updateMatrixWorld(true)
      return new Box3().setFromObject(mesh)
    })
    const coords = getEmptyCoords({ mapSize: mapSize * .9 }).filter(({ x, z }) =>
      occupied.every(box => x < box.min.x - 3 || x > box.max.x + 3 || z < box.min.z - 3 || z > box.max.z + 3)
      && Math.hypot(x - playerStart.x, z - playerStart.z) > difficulty.playerSafeDistance
      && Math.hypot(x - exit.x, z - exit.z) > 12)
    if (coords.length < difficulty.guardCount) throw new Error(`Rajlovac needs ${difficulty.guardCount} clear guard positions.`)
    this.createAircraftInstances()

    this.guardControllers = []
    for (const { x, z } of coords.slice(0, difficulty.guardCount)) {
      const { body, model } = makeCharacter(sample(guards),
        { x, z, bounds, targets: [this.player], ...world })
      const controller = new CharacterAI(body, {
        target: this.player, way: 'wander', sight: difficulty.guardSight,
        sees: (from, to) => seesAtEyeHeight(world, from, to),
      })
      this.controllers.push(controller)
      this.guardControllers.push(controller)
      this.add(body, model)
      this.guards.push(body)
    }

    this.molotovHand = new GrenadeHand(this.player, {
      kind: grenades.molotov,
      isBlocked: (from, direction, distance) => this.player.isBlocked(from, direction, distance),
      onBurst: point => this.resolveMolotov(point),
    })
    this.add(this.molotovHand, this.molotovHand.grenade, new MolotovView(this.molotovHand.grenade))

    this.addMesh(ground, runwayMesh, airfieldMarkings(mapSize, this.aircraft, heightAt),
      createMoon({ color: 0x9fbaff, planetColor: 0xe7edff, intensity: 1.2 }), airport, airport2, bunker)
  }

  sceneUI() {
    const destroyed = this.aircraft.filter(plane => plane.dead)
    const left = this.aircraft.length - destroyed.length
    return this.ui.scoreUI('Score', destroyed.length, 'Enemy left', left)
  }

  createAircraftInstances() {
    const zones = new Map()
    const bodyByProxy = new WeakMap()
    const proxyHolder = new Group()

    for (const body of this.aircraft) {
      // Depth bands keep each instanced batch small enough for useful frustum culling.
      const zone = Math.floor((body.z + mapSize / 2) / 60)
      const proxies = []
      const view = this.aircraftViewByBody.get(body)
      this.aircraftBoundsByBody.set(body, new Box3().setFromObject(view.mesh))

      view.mesh.traverse(part => {
        if (!part.isMesh || !part.visible || Array.isArray(part.material) || part.material.transparent) return

        const proxy = new Mesh(part.geometry, part.material)
        part.updateWorldMatrix(true, false)
        part.matrixWorld.decompose(proxy.position, proxy.quaternion, proxy.scale)
        proxy.userData.look = part.material
        proxy.castShadow = part.castShadow
        proxy.receiveShadow = part.receiveShadow
        proxy.renderOrder = part.renderOrder
        proxyHolder.add(proxy)
        part.visible = false

        proxies.push(proxy)
        bodyByProxy.set(proxy, body)
      })

      if (!zones.has(zone)) zones.set(zone, [])
      zones.get(zone).push(...proxies)
    }

    for (const parts of zones.values()) {
      const group = new InstancedParts({ parts, scene: this.scene })

      for (const { mesh, parts: instances } of group.sets) {
        this.aircraftInstanceMeshes.push(mesh)
        this.aircraftBodiesByInstance.set(mesh, instances.map(part => bodyByProxy.get(part)))
        mesh.castShadow = instances.some(part => part.castShadow)
        mesh.receiveShadow = instances.some(part => part.receiveShadow)
        mesh.computeBoundingSphere()
        mesh.frustumCulled = true
      }
    }
  }

  update(dt) {
    super.update(dt)
    const { now } = this.session.gameplay.clock
    const shotsFired = this.player.shotsFired > 0 || this.guards.some(guard => guard.shotsFired > 0)
    if (this.session.state === 'running' && shotsFired && !this.alarmed) this.raiseAlarm()
    this.updateSearchlights(now)
    const throwPressed = Boolean(this.playerInput.special)
    if (this.session.state !== 'running' || this.ui.screen || this.ui.outro) return
    if (throwPressed) this.throwMolotov()
    const destroyed = this.aircraft.filter(plane => plane.dead)

    if (destroyed.length && !this.alarmed) this.raiseAlarm()
    if (this.player.dead) return this.lose(text.defeat)
    if (destroyed.length === this.aircraft.length && this.exitDeadline === null) this.openExit(now)
    if (this.exitDeadline === null) return
    if (Math.hypot(this.player.x - exit.x, this.player.z - exit.z) <= exitRadius) return this.victory(text.victory)
    if (now >= this.exitDeadline) this.defeat(text.defeat)
  }

  updateSearchlights(now) {
    if (!this.alarmed) return
    for (const { light, phase } of this.searchlights || []) {
      const angle = Math.PI + Math.sin(now * .85 + phase) * .75
      light.target.position.set(light.position.x + Math.cos(angle) * 120, 0, light.position.z + Math.sin(angle) * 120)
      light.intensity = 2400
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
    if (!target?.alive) return
    const bounds = this.aircraftBoundsByBody.get(target)
    if (point.x < bounds.min.x - .5 || point.x > bounds.max.x + .5
      || point.z < bounds.min.z - .5 || point.z > bounds.max.z + .5) return
    target.takeHit(target.health.current, this.player)
    if (target.dead) this.sceneAudio.emit('explosion.mp3', {
      profile: 'explosion', spatial: { position: { x: point.x, y: point.y, z: point.z } },
    })
  }

  raiseAlarm() {
    if (this.alarmed) return
    this.alarmed = true
    for (const controller of this.guardControllers || []) {
      controller.sight = difficulty.alertedGuardSight
      controller.body.reach = Math.min(controller.body.reach, difficulty.guardFireRange)
      controller.set('pursue')
    }
  }

  openExit(now) {
    this.exitDeadline = now + retreatDuration
    this.exitMarker.visible = true
    this.exitBeacon.visible = true
  }
}
