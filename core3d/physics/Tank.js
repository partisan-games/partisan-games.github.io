import { MathUtils, Vector3 } from 'three'
import { getSize, mapRange } from '/core3d/helpers.js'
import { loadedModel } from '/core3d/assets/models.js'
import Vehicle from '/core3d/physics/Vehicle.js'
import { models as hotchkissModels } from '/core3d/actor/derived/Hotchkiss.js'
import { hotchkissTrackMotion } from '/core3d/actor/derived/HotchkissTracks.js'
import { vehicles } from '/core3d/actor/derived/ww2Vehicles.js'
import { vehicleTravel } from '/core3d/actor/derived/vehicleTravel.js'
import { wearMarkings } from '/core3d/markings.js'
import turretAim, { traverse, turretSpeed } from '/core3d/actor/derived/turretAim.js'
import { Smoke } from '/core3d/Particles.js'
import EngineSound from '/core3d/physics/EngineSound.js'
import * as partNames from '/core3d/assets/partNames.js'

const wheelFront = { x: .75, y: .1, z: 1.25 }
const wheelBack = { x: .75, y: .1, z: -1.25 }

/**
 * The tanks to drive, the two of Kraljevo, each centred on the wheels of the body and facing +z, as fast as the real one
 * at most: the Hotchkiss H35 28 km/h (owner, 2026-11-28), the Renault R35 20 (data/modelStatistics.json), turned from
 * its model's -z. Each wears the markings of the army that held it in the rising instead of its model's own: the
 * Hotchkiss the Chetniks', the R35 the Partisans' (scenes/kraljevo/README.md). `tracks(mesh, pose)` moves the belts by
 * the pose read every frame.
 */
export const tanks = {
  hotchkiss: { model: { ...hotchkissModels[0], shouldCenter: true }, maxSpeed: 28, army: 'chetniks',
    tracks: (mesh, pose) => hotchkissTrackMotion(mesh, () => pose) },
  renault: { model: { ...vehicles['renault-r35'].model, shouldCenter: true, angle: Math.PI / 2 }, maxSpeed: 20,
    army: 'partisans', tracks: (mesh, pose) => vehicleTravel(mesh, () => pose) },
}

/** What to load for the Hotchkiss, the tank of `kind` none is given; a game awaits requestModels(models) before it creates one. */
export const models = [tanks.hotchkiss.model]

/** The size of a tank of `kind`, its model loaded, before one is built. */
export const tankSize = kind => getSize(loadedModel(tanks[kind].model))

/** How loud a tank's engine runs, idling and at full throttle. */
const tankEngineVolume = { idle: .15, full: .35 }

const smokeParam = { size: .5, num: 25, maxRadius: .22, color: 0xffffff, opacity: .5 }

const from = new Vector3()

/**
 * A tank of `kind`, one of `tanks`, driven by the player on WASD; the arrows, or a finger dragged across the right half
 * of a touch screen (`look`), turn its turret, by hand as fast as the turret turns, and its camera looks the way the gun
 * points.
 */
export default class Tank extends Vehicle {
  constructor({ kind = 'hotchkiss', ...param } = {}) {
    const { model, maxSpeed, tracks, army } = tanks[kind]
    super({ mesh: loadedModel(model).clone(), wheelFront, wheelBack, maxSpeed, maxEngineForce: 1000, aims: true, ...param })
    if (army) wearMarkings(this.mesh, model.file, army)
    const forward = new Vector3()
    const { mesh } = this
    // where it stands and the way it faces, in a character's yaw, as its belts read them
    const pose = {
      get x() {
        return mesh.position.x
      },
      get z() {
        return mesh.position.z
      },
      get yaw() {
        forward.set(0, 0, 1).applyQuaternion(mesh.quaternion)
        return Math.atan2(-forward.z, forward.x)
      },
      dead: false,
    }
    this.tracks = tracks(mesh, pose)
    const turret = this.mesh.getObjectByName(partNames.turret)
    this.turretNode = turret
    this.gunNode = turret?.getObjectByName(partNames.gun)
    this.turret = turret && turretAim(turret, this.gunNode)
    /** How far a finger has asked the turret to turn that it has not turned yet, in radians. */
    this.turretGoal = 0
    this.updateView()
    this.chaseCamera?.alignCamera()
    this.engine = new EngineSound(this, 'engine-6000.mp3', { volume: tankEngineVolume })
    this.smokeLeft = this.createSmoke()
    this.smokeLeft.mesh.translateX(.4)
    this.smokeRight = this.createSmoke()
    this.smokeRight.mesh.translateX(-.4)
  }

  createSmoke() {
    const smoke = new Smoke(smokeParam)
    smoke.mesh.translateY(.5)
    // the exhaust is at the back
    smoke.mesh.translateZ(-2)
    smoke.mesh.rotateX(-Math.PI * .5)
    this.mesh.add(smoke.mesh)
    return smoke
  }

  /** The centre of the muzzle ring, which goes down with the gun. */
  get muzzle() {
    return this.mesh.getObjectByName(partNames.muzzle)?.getWorldPosition(new Vector3())
  }

  /**
   * The way its gun points along the ground: from its trunnion to its muzzle, which the turret carries round; the
   * hull's nose without them.
   */
  get gunWay() {
    const { muzzle, gunNode } = this
    const nose = this.mesh.getWorldDirection(new Vector3())
    if (!muzzle || !gunNode) return nose
    const way = muzzle.sub(gunNode.getWorldPosition(from)).setY(0)
    return way.lengthSq() ? way.normalize() : nose
  }

  /** Turns the turret and raises the gun toward `point`, in world coordinates, for `dt` seconds. */
  aimAt(point, dt) {
    this.turret?.aimAt(point, dt)
  }

  /** Only raises the gun toward `point` for `dt` seconds; the player turns the turret. */
  layGun(point, dt) {
    this.turret?.liftAt(point, dt)
  }

  /** The camera looks from the hull's nose to the gun's way, turned about the upright. */
  get viewTurn() {
    const { mesh } = this
    if (!this.turretNode) return 0
    mesh.updateMatrixWorld()
    const nose = mesh.getWorldDirection(new Vector3()).setY(0).normalize(), gun = this.gunWay
    return Math.atan2(nose.z * gun.x - nose.x * gun.z, nose.x * gun.x + nose.z * gun.z)
  }

  /** A finger's drag asks the turret to turn `yaw` radians, which it does as fast as it turns. */
  look(yaw) {
    this.turretGoal = MathUtils.clamp(this.turretGoal + yaw, -Math.PI, Math.PI)
  }

  end() {
    super.end()
    this.tracks?.dispose()
    this.engine.stop() // the engine must not go on in the next game
  }

  updateMeshes() {
    super.updateMeshes()
    this.tracks?.update()
  }

  update(delta, t) {
    super.update(delta)
    this.engine.update(delta)
    const { input, turretNode } = this
    const way = (input.turnLeft ? 1 : 0) - (input.turnRight ? 1 : 0)
    if (turretNode && way) traverse(turretNode, null, way, 0, delta)
    else if (turretNode && this.turretGoal) {
      // a finger's turn, as far as the turret turns in the frame; what it cannot turn, at the end of its arc, is dropped
      const step = MathUtils.clamp(this.turretGoal, -turretSpeed * delta, turretSpeed * delta)
      const before = turretNode.rotation.y
      traverse(turretNode, null, Math.sign(step), 0, Math.abs(step) / turretSpeed)
      const turned = turretNode.rotation.y - before
      this.turretGoal = Math.abs(turned) < Math.abs(step) - 1e-9 ? 0 : this.turretGoal - turned
    }

    const maxVelocity = mapRange(this.speed, 0, 30, 3, 8)
    const options = { min: -1.25, minVelocity: maxVelocity / 2, maxVelocity, loop: this.input.keyPressed }

    this.smokeLeft.update(delta, t, options)
    this.smokeRight.update(delta, t, options)

    if (!this.input.controlsPressed) {
      this.smokeLeft.reset({ randomize: false, opacity: smokeParam.opacity })
      this.smokeRight.reset({ randomize: false, opacity: smokeParam.opacity })
    }
  }
}
