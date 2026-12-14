import { Vector3 } from 'three'
import { mapRange } from '/core3d/helpers.js'
import { loadedModel } from '/core3d/assets/models.js'
import Vehicle from '/core3d/physics/Vehicle.js'
import { models as hotchkissModels } from '/core3d/actor/derived/Hotchkiss.js'
import { hotchkissTrackMotion } from '/core3d/actor/derived/HotchkissTracks.js'
import { vehicles } from '/core3d/actor/derived/ww2Vehicles.js'
import { vehicleTravel } from '/core3d/actor/derived/vehicleTravel.js'
import { wearMarkings } from '/core3d/markings.js'
import turretAim from '/core3d/actor/derived/turretAim.js'
import { Smoke } from '/core3d/Particles.js'
import Sound from '/core/io/audio/SoundSource.js'
import { audioPoint } from '/core/io/audio/audio3d.js'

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

const smokeParam = { size: .5, num: 25, maxRadius: .22, color: 0xffffff, opacity: .5 }

/** A tank of `kind`, one of `tanks`, driven by the player. */
export default class Tank extends Vehicle {
  constructor({ kind = 'hotchkiss', ...param } = {}) {
    const { model, maxSpeed, tracks, army } = tanks[kind]
    super({ mesh: loadedModel(model).clone(), wheelFront, wheelBack, maxSpeed, maxEngineForce: 1000, ...param })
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
    const turret = this.mesh.getObjectByName('turret')
    this.turret = turret && turretAim(turret, turret.getObjectByName('gun'))
    this.zvuk = new Sound('engine-6000.mp3', { volume: .2, loop: true, profile: 'engine', spatial: audioPoint(this) })
    this.sounds.push(this.zvuk)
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
    return this.mesh.getObjectByName('muzzle')?.getWorldPosition(new Vector3())
  }

  /** Turns the turret and raises the gun toward `point`, in world coordinates, for `dt` seconds. */
  aimAt(point, dt) {
    this.turret?.aimAt(point, dt)
  }

  end() {
    super.end()
    this.tracks?.dispose()
    this.zvuk.stop() // the engine must not go on in the next game
  }

  updateMeshes() {
    super.updateMeshes()
    this.tracks?.update()
  }

  update(delta, t) {
    super.update(delta)
    this.zvuk.volume = .15 + .2 * Math.min(1, Math.abs(this.engineForce) / this.maxEngineForce)
    this.zvuk.setPlaying(true)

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
