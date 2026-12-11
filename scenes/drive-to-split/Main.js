import * as THREE from 'three'
import Scene3D from '/core/Scene3D.js'
import { createSun } from '/core3d/light.js'
import PhysicsWorld from '/core3d/physics/PhysicsWorld.js'
import { getHeightData } from '/core3d/terrain/heightmap.js'
import { ammoReady, createTerrain } from '/core3d/physics/index.js'
import { heightColors } from '/core3d/ground.js'
import { loadModel } from '/core3d/loaders.js'
import { createSphere } from '/core3d/geometry/index.js'
import TownHouse, { modelOf as houseModel } from '/core3d/actor/buildings/TownHouse.js'
import Kubelwagen, { models as carModels } from '/core3d/physics/Kubelwagen.js'
import ArmoredCar, { models as armoredCarModels } from './ArmoredCar.js'
import customStartScreen, { vehicleChoices } from './startScreen.js'
import { requestModels } from '/core3d/assets/models.js'
import { keys } from '/core/io/keys.js'
import { baseControls } from '/ui/Controls.js'
import { uiTexts } from '/ui/texts.js'
import { currentStyleClasses } from '/ui/styles.js'
import { texts } from '/scenes/texts.js'
import { Course, route, timeLimit, heightAt, yawToward, flagAt, boulderAt, treeAt, landmarkModels, rampBetween } from './route.js'

const text = texts['drive-to-split']
// the stone house of the staff, a Dalmatian one
const staffHouse = 'rock-house'
// the Dalmatian karst, from the low ground up: scrub in the hollows, then grey limestone, paler on the heights
const karstColors = [0x66704c, 0x7d7f72, 0x9a9890, 0xbab8b0]

const { randFloatSpread } = THREE.MathUtils

export default class DriveToSplitScene extends Scene3D {
  constructor() {
    super({
      controlKeys: { ...baseControls, [keys.jump.label]: uiTexts.controls.brake },
      reportText: text.report, customStartScreen,
    })
  }

  async init() {
    await Promise.all([requestModels([houseModel(staffHouse), ...landmarkModels]), ammoReady])
    this.physics = new PhysicsWorld({ scene: this.scene })
    this.session.scope.add(() => this.physics.dispose())

    this.addMesh(createSun({ planetColor: 0xB0E0E6 }))

    const { data, width, depth } = await getHeightData('/assets/images/heightmaps/wiki-smooth.png', 5)
    const terrain = await createTerrain({ data, width, depth, minHeight: -2, maxHeight: 16, own: this.physics.own })
    // drawn from its simplified model, at most 30 cm off the smoothed heightfield the wheels roll on
    const drawn = await loadModel({ file: 'nature/wiki-smooth-terrain/model.glb', scale: 1, castShadow: false })
    terrain.geometry.dispose()
    terrain.geometry = drawn.getObjectByProperty('isMesh', true).geometry
    // over the heights the drawn ground spans once lowered, from about −7 to 5 m
    await heightColors({ geometry: terrain.geometry, minY: -7, maxY: 5, terrainColors: karstColors })
    this.physics.add(terrain)

    // createTerrain lowers the field by its middle height
    const ground = place => heightAt({ data, width, depth }, -7, place)
    const { start, landmarks, staff, ramps } = route
    for (const [from, to] of ramps) this.physics.add(rampBetween(ground, landmarks[from], landmarks[to]), 0)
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

    for (let i = 0; i < 5; i++) {
      const ball = createSphere({ color: 0xfffacd })
      ball.position.set(randFloatSpread(40), 0, randFloatSpread(40))
      this.physics.add(ball, 800)
    }

    this.startAt = new THREE.Vector3(start.x, ground(start) + 2, start.z)
    this.startFacing = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yawToward(start, landmarks[0]))
  }

  handleClick(e) {
    if (e.target.tagName === 'INPUT' && vehicleChoices.includes(e.target.id)) this.play(e.target.id)
  }

  /** Loads the vehicle the player chose and puts it at the start. */
  async prepare(choice) {
    const [Car, models] = choice === 'sdkfz222' ? [ArmoredCar, armoredCarModels] : [Kubelwagen, carModels]
    await requestModels(models)
    if (this.ui.ended) return
    this.vehicle = new Car({ camera: this.camera, world: this.physics, pos: this.startAt, quaternion: this.startFacing })
    this.audioPlayer = () => this.vehicle
    this.add(this.vehicle)
    this.addMesh(...this.vehicle.wheelMeshes)
  }

  update(dt, t) {
    super.update(dt, t)
    this.physics?.update(dt)
    if (!this.vehicle) return

    if (this.vehicle.isFlipped) this.defeat()
    if (this.timeLeft <= 0) this.defeat(text.late)
    if (!this.course.reach(this.vehicle.mesh.position)) return
    if (this.course.done) this.victory(text.victory)
    else this.ui.showMessage(text.checkpoint(this.course.passed, route.landmarks.length))
  }

  get timeLeft() {
    return timeLimit - this.session.clock.now
  }

  sceneUI() {
    const remaining = Math.max(0, Math.ceil(this.timeLeft))
    const time = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`
    return /* html */`
      <div class="top-left ${currentStyleClasses().score}">${text.remaining(time)}</div>
    `
  }
}
