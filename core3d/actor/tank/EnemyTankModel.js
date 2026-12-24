import * as THREE from 'three'
import Sound from '/core/io/audio/SoundSource.js'
import { audioPoint } from '/core/io/audio/audio3d.js'
import { Explosion, FlameUp, Smoke } from '/core3d/Particles.js'
import BarrelFlash from '/core3d/actor/BarrelFlash.js'
import ShellTracer from '/core3d/actor/ShellTracer.js'
import { gunSounds } from '/core/actor/gunSounds.js'
import * as partNames from '/core3d/assets/partNames.js'

const smokeTime = 2.4
const smokeOpacity = .36

const at = new THREE.Vector3(), way = new THREE.Vector3()

/**
 * What an `EnemyTank` shows besides its hull, which it moves itself: the belts and the scars of `partMotion`, a
 * pool vehicle's (`descriptionOf(id).partMotion`), the flash and sound of each shot, its shell in flight, the burst where
 * it lands, and the fire and smoke of its wreck.
 */
export default class EnemyTankModel {
  constructor(tank, { partMotion }) {
    this.tank = tank
    this.motion = partMotion?.(tank.mesh, tank)
    this.mesh = new THREE.Group()
    this.seen = { shots: tank.shotsFired, blasts: tank.blasts, dead: tank.dead }
    this.smokeAge = Infinity
    this.gun = tank.mesh.getObjectByName(partNames.gun)
    this.shotSound = new Sound(gunSounds.cannon.shot, { profile: 'cannon', spatial: audioPoint(tank) })
    this.sounds = [this.shotSound]
    this.explosion = new Explosion({ size: 3 })
    this.flash = new BarrelFlash()
    this.embers = new FlameUp({ num: 12, size: .52, color: 0xffa050, opacity: .85,
      minRadius: .02, maxRadius: .21, minVelocity: .75, maxVelocity: 1.35, min: -.65 })
    this.embers.mesh.frustumCulled = false
    this.smoke = new Smoke({ num: 8, size: .5, opacity: smokeOpacity, color: 0x777167, maxRadius: .16,
      minVelocity: .3, maxVelocity: .65 })
    for (const effect of [this.explosion, this.flash, this.embers, this.smoke]) {
      effect.mesh.visible = false
      this.mesh.add(effect.mesh)
    }
    this.tracer = new ShellTracer()
    this.mesh.add(this.tracer.mesh)
  }

  /** The tip of the barrel in `at`, and the unit way out of it in `way`. */
  muzzleFrame() {
    this.tank.muzzle.getWorldPosition(at)
    this.gun.getWorldPosition(way)
    way.subVectors(at, way).normalize()
  }

  update(dt, t) {
    const { tank, seen } = this
    this.motion?.update()
    this.muzzleFrame()
    if (tank.shotsFired > seen.shots) {
      this.shotSound.play()
      this.flash.fire(at, way)
    }
    this.flash.update(dt, { at, way, hidden: tank.dead })
    this.tracer.update(tank.shell)
    if (tank.blasts > seen.blasts) {
      this.explosion.reset({ pos: tank.lastBlast, unitAngle: .2 })
      this.audioScene?.emit('explosion.mp3', { profile: 'explosion', spatial: { position: tank.lastBlast.clone() } })
    }
    this.explosion.expand({ velocity: 1.1, maxRounds: 30 })
    this.smokeAge += dt
    if (tank.dead && !seen.dead) {
      at.set(tank.x, tank.y + .9, tank.z)
      this.embers.reset({ pos: at, unitAngle: .15, opacity: .85 })
      this.smoke.reset({ pos: at, unitAngle: .13, opacity: smokeOpacity })
      this.smokeAge = 0
    }
    this.embers.mesh.visible = tank.dead
    if (tank.dead) this.embers.update(dt, t)
    this.smoke.mesh.visible = tank.dead && this.smokeAge < smokeTime
    if (this.smoke.mesh.visible) {
      this.smoke.update(dt, t, { rotateY: 0 })
      this.smoke.mesh.material.opacity = smokeOpacity * (1 - this.smokeAge / smokeTime)
    }
    Object.assign(seen, { shots: tank.shotsFired, blasts: tank.blasts, dead: tank.dead })
  }

  end() {
    this.motion?.dispose()
    this.tracer.end()
  }
}
