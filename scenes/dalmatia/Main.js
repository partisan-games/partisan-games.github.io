import * as THREE from 'three'
import Scene3D from '/core/Scene3D.js'
import { createSun, dirLight, hemLight } from '/core3d/light.js'
import { isTouchScreen } from '/config.js'
import TouchLook from '/core3d/actor/characters/TouchLook.js'
import PhysicsWorld from '/core3d/physics/PhysicsWorld.js'
import { ammoReady, createTerrainBodyFromData } from '/core3d/physics/index.js'
import limitVisibility from '/core3d/visibility.js'
import TownHouse, { modelOf as houseModel } from '/core3d/actor/buildings/TownHouse.js'
import ArmoredCar, { modelsOf, standingAt } from './ArmoredCar.js'
import { placeChase } from '/core3d/actor/ChaseCamera.js'
import { chaseView } from '/core3d/physics/Vehicle.js'
import customStartScreen, { vehicleChoices } from './startScreen.js'
import { loadedModel, requestModels } from '/core3d/assets/models.js'
import EnemyGun from '/core3d/actor/artillery/EnemyGun.js'
import EnemyGunModel from '/core3d/actor/artillery/EnemyGunModel.js'
import { models as cannonModels, hitModel, wreckModel } from '/core3d/actor/derived/Cannon.js'
import { keys } from '/core/io/keys.js'
import { baseControls } from '/ui/Controls.js'
import { healthBar } from '/ui/components.js'
import Health from '/core/gameplay/Health.js'
import { toughness } from '/core/gameplay/durability.js'
import makeBomber from '/core3d/actor/soldiers/Bomber.js'
import { uiTexts } from '/ui/texts.js'
import { currentStyleClasses } from '/ui/styles.js'
import { texts } from '/scenes/texts.js'
import { Course, route, timeLimit, yawToward, flagAt, boulderAt, treeAt, landmarkModels, rampOn } from './route.js'
import { midway, roadCurve, roadMesh } from './road.js'
import { dryStoneWalls, groundColour, groveModels, groves, meadows, rockOutcrops, vegetation, wallLines } from './nature.js'
import { carvedGround, farMountains, tileHeights, tileMesh, tiles, tilesAlong } from './terrain.js'
import groundMaterial, { grassCover } from './groundMaterial.js'
import { stoneWallMaterial } from '/core3d/geometry/stoneWall.js'
import { ambushPlaces, ambushes, barricadeAt, bomber, gunPlace, guns, models as enemyModels } from './enemies.js'
import { layWarTraces, models as warModels } from './warTraces.js'
import Convoy, { models as convoyModels } from './convoy.js'
import blast from '/core/gameplay/blast.js'
import runOver from '/core/gameplay/runOver.js'

const text = texts.dalmatia
// the stone house of the staff, a Dalmatian one
const staffHouse = 'rock-house'
// a clear September day over the karst, as on the owner's photo; a light blue haze far off still hides where the land
// along the road ends
const haze = { metres: 150, clear: 95, color: 0xa9cde6 }
// the field walls stand as high as on the photo; the Germans crouch behind lower ones and fire over them
const fieldWall = 1.2
// where the sun stands from the car, so that its light and shadows go along
const sunAside = new THREE.Vector3(15, 50, 50)
/** The solid that stands for a field gun, in metres, as in Kraljevo; the car crushes it. */
const gunSolid = { x: 1.6, y: 1.3, z: 4 }
/**
 * The Germans throw stick grenades at the car, whose burst within a grenade's reach of its middle takes a grenade's
 * damage from its armour; rifle fire would do nothing to it (owner). A man the car drives over dies, as under any
 * armoured car (`runOver`). The car has no gun to fire, as fighting does not fit the drive (owner); `coverHeight` is
 * how tall the walls the Germans crouch behind are, in metres.
 */
const fight = { coverHeight: .8 }

/** The ground kept clear round a gun and on its way to its `front` on the road, so that it sees the road. */
const gunField = ({ x, z, front }) => [0, .25, .5, .75].map(share =>
  [x + (front.x - x) * share, z + (front.z - z) * share, 6])

export default class RaceThroughDalmatiaScene extends Scene3D {
  constructor() {
    super({
      controlKeys: { ...baseControls, [keys.brake.label]: uiTexts.controls.brake },
      reportText: text.report, customStartScreen,
    })
  }

  takeReplayAssets() {
    const { squares, road, mountains } = this.landscape
    return this.takeReplayMeshes(this.landscape, [...squares.map(({ mesh }) => mesh), road, mountains])
  }

  makeLandscape() {
    const curve = roadCurve(route)
    const { height: groundAt, roadDistance } = carvedGround(curve)
    const heights = tilesAlong(curve).map(centre => ({ centre, heights: tileHeights(groundAt, centre) }))
    const low = Math.min(...heights.map(({ heights }) => heights.min))
    const high = Math.max(...heights.map(({ heights }) => heights.max))
    const colourAt = (y, colour) => groundColour((y - low) / (high - low), colour)
    const surface = groundMaterial()
    const coverAt = (x, z, up) => grassCover(x, z, up, roadDistance(x, z))
    const squares = heights.map(({ centre, heights }) => {
      // A level square still needs some height for its body.
      const middle = (heights.min + heights.max + .1) / 2
      return { centre, heights, mesh: tileMesh(heights, groundAt, centre, middle, colourAt, surface, coverAt) }
    })
    return { curve, groundAt, roadDistance, low, high, squares, road: roadMesh(curve, groundAt),
      mountains: farMountains({ radius: haze.metres - 10, haze: haze.color }) }
  }

  async init(retained) {
    await Promise.all([requestModels([houseModel(staffHouse), ...landmarkModels, ...enemyModels, ...groveModels, ...warModels, ...convoyModels, ...modelsOf(vehicleChoices[0])]), ammoReady])
    if (this.ui.ended) return
    this.physics = new PhysicsWorld({ scene: this.scene })
    this.session.scope.add(() => this.physics.dispose())

    this.sun = createSun({ planetColor: 0xfff1c6, addLight: false })
    this.sun.material.emissive.setHex(0xffe9ae)
    this.sun.material.emissiveIntensity = .6
    this.sunlight = dirLight({ color: 0xfff2da, intensity: 3, pos: [0, 0, 0],
      target: new THREE.Object3D(), area: 32, mapSize: 1024 })
    this.sunlight.castShadow = !isTouchScreen
    this.sunlight.shadow.camera.near = 1
    this.sunlight.shadow.camera.far = 140
    this.sun.add(this.sunlight)
    this.addMesh(this.sun, this.sunlight.target)
    hemLight({ scene: this.scene, skyColor: 0xd8e9f7, groundColor: 0x7b8067, intensity: 1.75 })
    this.backgroundColor = haze.color
    limitVisibility({ scene: this.scene, camera: this.camera, ...haze })
    // just inside what the camera draws
    this.landscape = retained ?? this.makeLandscape()
    const { curve, groundAt, roadDistance, low, high, squares, road, mountains } = this.landscape
    this.mountains = mountains
    this.addMesh(mountains, road, ...squares.map(({ mesh }) => mesh))
    const { start, landmarks, staff, ramps } = route
    this.groundAt = groundAt
    const ground = place => groundAt(place.x, place.z)
    this.lowest = low
    for (const { centre, heights, mesh } of squares) {
      const { data, width, depth, min, max } = heights
      mesh.userData.body = createTerrainBodyFromData({ data, width, depth, mapWidth: width - 1, mapDepth: depth - 1,
        minHeight: min, maxHeight: max + .1, x: centre.x, z: centre.z, own: this.physics.own })
      this.physics.add(mesh)
    }
    // the start is the road's first point, each landmark the next
    const rampPlaces = ramps.map(([from, to]) => midway(curve, from + 1, to + 1))
    for (const place of rampPlaces) this.physics.add(rampOn(ground, place), 0)
    // the boulders stop the car; it drives past a tree
    for (const place of landmarks)
      if (place.kind === 'rock') boulderAt(this.physics, ground, place)
      else this.addMesh(treeAt(ground, place))
    this.addMesh(flagAt(ground, staff))
    const house = new TownHouse(staffHouse).mesh
    const behind = { x: staff.x, z: staff.z + 9 }
    house.position.set(behind.x, ground(behind), behind.z)
    house.rotation.y = yawToward(behind, landmarks.at(-1))
    this.addMesh(house)
    this.course = new Course()

    // the soldiers look toward the car, which waits here until it is chosen
    this.startAt = new THREE.Vector3(start.x, ground(start), start.z)
    const along = curve.getTangent(0)
    this.startFacing = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(along.x, along.z))
    // while the car is chosen, the first car's chase camera at the start, so the game begins on the same view (owner)
    const first = standingAt(vehicleChoices[0], this.startAt, this.startFacing)
    placeChase(this.camera, first, chaseView(first.size))

    const posts = ambushes.flatMap(ambush => ambushPlaces(curve, ambush))
    for (const { at, barricade } of ambushes) if (barricade) barricadeAt(this.physics, curve, at - barricade, groundAt)
    this.target = this.carTarget()
    this.ambush(posts, groundAt)
    const gunPlaces = guns.map(gun => gunPlace(curve, gun))
    this.guns = gunPlaces.map(place => this.gunAt(place, groundAt))
    this.convoy = new Convoy({ curve, groundAt, physics: this.physics })
    this.session.scope.add(() => this.convoy.end())

    // the war's traces, walls and growth keep off the landmarks, the ramps, the start, the staff house and the Germans'
    // posts and guns and the guns' view of the road, walls and growth off the traces too, growth off the road
    const kept = [...landmarks.map(({ x, z }) => [x, z, 9]), ...rampPlaces.map(({ at }) => [at.x, at.z, 10]),
      [start.x, start.z, 12], [behind.x, behind.z, 16], ...posts.map(({ x, z }) => [x, z, 5]),
      ...gunPlaces.flatMap(gunField)]
    const war = layWarTraces({ curve, groundAt, physics: this.physics, clear: kept })
    kept.push(...war.taken)
    this.addMesh(...war.patches)
    this.session.scope.add(() => war.wrecks.forEach(wreck => wreck.end()))
    const { lines, pens } = wallLines({ curve, clear: kept, roadDistance })
    const material = stoneWallMaterial(), walls = { groundAt, physics: this.physics, material, size: tiles.size }
    // Roadside decorations are rebuilt, so their material has a separate lifetime from the retained terrain.
    const surface = groundMaterial(squares[0].mesh.material)
    this.addMesh(...dryStoneWalls({ lines, height: fieldWall, ...walls }),
      ...dryStoneWalls({ lines: posts.map(({ wall }) => wall), height: fight.coverHeight, ...walls }))
    this.addMesh(meadows({ pens, groundAt, material: surface }), groves({ pens, lines, groundAt, clear: kept, roadDistance }))
    this.addMesh(...vegetation({ curve, groundAt, roadDistance, clear: kept,
      heightAt: (x, z) => (groundAt(x, z) - low) / (high - low) }))
    this.addMesh(...rockOutcrops({ curve, groundAt, roadDistance, clear: kept, pens, lines,
      map: surface.userData.stoneMap }))

  }

  /** The car as the Germans aim at it, once it is chosen: where it is, whether it still drives, and its armour to hit. */
  carTarget() {
    const scene = this
    return { get x() {
      return scene.vehicle?.mesh.position.x ?? 0
    }, get y() {
      return scene.vehicle?.mesh.position.y ?? 0
    }, get z() {
      return scene.vehicle?.mesh.position.z ?? 0
    }, get mesh() {
      return scene.vehicle?.mesh
    }, get alive() {
      return Boolean(scene.vehicle) && scene.armor.alive
    }, takeHit: damage => scene.armor.damage(damage) }
  }

  /**
   * The Germans at their `posts` along the road, each crouched behind his wall facing it, who rise and throw a stick
   * grenade where the car will be once it comes within a throw.
   */
  ambush(posts, groundAt) {
    const car = this.target
    const onBurst = point => {
      for (const { body, damage } of blast(point, [car], 'grenade')) body.takeHit(damage)
    }
    this.enemies = posts.map(({ x, z, front }) => {
      const { body, controller, parts } = makeBomber(bomber, { x, z, groundAt, targets: [car], onBurst, landOn: groundAt })
      body.face(front)
      this.controllers.push(controller)
      this.add(body, ...parts)
      return body
    })
  }

  /**
   * A field gun at `x`, `z` on the ground `groundAt` gives, facing its `front` on the road until it fires at the car in
   * reach; whatever stands between them takes its shell.
   */
  gunAt({ x, z, front }, groundAt) {
    const y = groundAt(x, z)
    const body = new THREE.Mesh(new THREE.BoxGeometry(gunSolid.x, gunSolid.y, gunSolid.z))
    body.visible = false
    body.position.set(x, y + gunSolid.y / 2, z)
    this.physics.add(body, 0)
    const [visual, damaged, wreck] = [cannonModels[0], hitModel, wreckModel].map(model => loadedModel(model).clone(true))
    for (const mesh of [visual, damaged, wreck]) mesh.position.set(x, y, z)
    damaged.visible = wreck.visible = false
    this.addMesh(visual, damaged, wreck)
    const gun = new EnemyGun({ x, y, z, target: this.target, world: this.physics, clock: this.session.clock, mesh: body,
      yaw: Math.atan2(front.x - x, front.z - z) })
    this.add(gun, new EnemyGunModel(gun, { visual, damaged, wreck }))
    return gun
  }

  handleClick(e) {
    if (e.target.tagName === 'INPUT' && vehicleChoices.includes(e.target.id)) this.play(e.target.id)
  }

  /** Loads the armoured car the player chose and puts it at the start. */
  async prepare(choice) {
    await requestModels(modelsOf(choice))
    if (this.ui.ended) return
    this.vehicle = new ArmoredCar({ id: choice, camera: this.camera, world: this.physics, at: this.startAt,
      quaternion: this.startFacing, groundAt: this.groundAt })
    this.audioPlayer = () => this.vehicle
    this.add(this.vehicle)
    this.addMesh(...this.vehicle.wheelMeshes)
    // on a touch screen the right thumb looks round the car
    if (isTouchScreen) this.controllers.push(new TouchLook(this.vehicle))

    this.armor = new Health({ maximum: toughness('armoredCar').health })
    // the car's body meets nothing but what stands up from the ground, as its wheels are rays
    this.carVelocity = new THREE.Vector3()
    const watch = () => this.physics.contacts.once(this.vehicle.body, (point, other) => {
      this.armor.damage(this.convoy.hit(other, this.carVelocity))
      watch()
    })
    watch()
    for (const gun of this.guns) gun.crushedBy(this.vehicle.body)
  }

  /** A German the car drives over dies. */
  runOver() {
    const { x, z } = this.vehicle.mesh.position
    for (const enemy of runOver({ x, z, speed: this.vehicle.speed, kind: 'armoredCar' }, this.enemies))
      enemy.takeHit(enemy.health.current)
  }

  update(dt, t) {
    super.update(dt, t)
    if (this.vehicle) {
      const velocity = this.vehicle.body.getLinearVelocity()
      this.carVelocity.set(velocity.x(), 0, velocity.z())
      this.convoy.drive(dt, this.vehicle.mesh.position)
    }
    this.physics?.update(dt)
    if (this.mountains) this.camera.getWorldPosition(this.mountains.position)
    if (!this.vehicle) return

    const { position } = this.vehicle.mesh
    this.sun.position.copy(position).add(sunAside)
    this.sunlight.target.position.copy(position)
    this.runOver()
    // off the edge of the land along the road
    if (this.vehicle.isFlipped || position.y < this.lowest - 20) this.defeat()
    if (!this.armor.alive) this.lose(text.destroyed)
    if (this.timeLeft <= 0) this.defeat(text.late)
    if (this.course.reach(this.vehicle.mesh.position) && this.course.done) this.victory(text.victory)
  }

  get timeLeft() {
    return timeLimit - this.session.clock.now
  }

  sceneUI() {
    const remaining = Math.max(0, Math.ceil(this.timeLeft))
    const time = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`
    return /* html */`
      ${this.armor ? healthBar(this.armor.current / this.armor.maximum, 'top-right') : ''}
      <div class="top-left ${currentStyleClasses().score}">${text.remaining(time)}</div>
    `
  }
}
