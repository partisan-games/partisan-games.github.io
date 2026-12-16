import * as THREE from 'three'
import { assets } from '/config.js'
import Sound from '/core/io/audio/SoundSource.js'
import { audioPoint } from '/core/io/audio/audio3d.js'
import { shootDecals } from '/core3d/decals.js'
import { engineRunning } from '/core/gameplay/bodies/aircraft/planeStates.js'
import wreckPaint from './wreckPaint.js'
import * as partNames from '/core3d/assets/partNames.js'

/** The scorch a crashed plane leaves on the ground, as wide as its wingspan at most, in metres. */
const scorchSize = { least: 6, most: 9 }
const down = { x: 0, y: -1, z: 0 }

/** The picture of a falling bomb, nose down, as the 2D games show it: its size in pixels, and how long it is in metres. */
const bombPicture = { src: 'items/bomba.png', width: 48, height: 114, length: 1.6 }
const textureLoader = new THREE.TextureLoader()

/** The look all the bombs of one plane share: the picture, upright and as long as a bomb, facing the camera. */
function bombLook() {
  const { src, width, height, length } = bombPicture
  const map = textureLoader.load(assets.images + src)
  map.colorSpace = THREE.SRGBColorSpace
  map.magFilter = THREE.NearestFilter
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, alphaTest: .5 }))
  sprite.scale.set(length * width / height, length, 1)
  return sprite
}

/** The look of a rocket: a dark tube lying along its flight. */
function rocketLook() {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, 2), new THREE.MeshBasicMaterial({ color: 0x333333 }))
  mesh.rotateX(Math.PI * .5)
  return mesh
}

/** How each kind of a plane's ordnance looks, and the sound it makes in flight: a bomb's whistle, a rocket's roar. */
const ordnanceLooks = {
  bomb: { look: bombLook, sound: 'shell-flight.mp3', volume: .45 },
  rocket: { look: rocketLook, sound: 'rocket-thrust.mp3', volume: .3 },
}

/** A bomb or rocket in flight: its `look`, and the `sound` of its kind of `ordnanceLooks`, seen and heard while it flies. */
class OrdnanceModel {
  constructor(body, look, { sound, volume }) {
    this.body = body
    this.mesh = look
    this.flightSound = new Sound(sound, { volume, loop: true, profile: 'ordnanceFlight', spatial: audioPoint(this) })
    this.sounds = [this.flightSound]
  }

  update() {
    const { body, mesh } = this
    const flying = body.state === 'flight'
    mesh.visible = flying
    mesh.position.set(body.x, body.y, body.z)
    this.flightSound.setPlaying(flying)
  }
}

/** The middle of the blades of `part`, in the world: alike and evenly spaced, they have it on their shaft. */
function bladesMiddle(part) {
  const sum = new THREE.Vector3(), point = new THREE.Vector3()
  let count = 0
  part.traverse(child => {
    if (!child.isMesh) return
    const { index, attributes: { position } } = child.geometry
    const corners = index ? index.array : Array.from({ length: position.count }, (_, i) => i)
    for (const i of corners) sum.add(point.fromBufferAttribute(position, i).applyMatrix4(child.matrixWorld))
    count += corners.length
  })
  return sum.divideScalar(count)
}

/**
 * The propeller `part` of `mesh`, or, when its model puts its origin off its shaft, a pivot set on the shaft that holds
 * it, so it turns in place rather than round its origin. Only how far the origin is beside the shaft counts, across the
 * line of flight of the mesh: one ahead of the blades, as on a spinner's tip, is on it, and a pivot at the blades'
 * middle, which their uneven corners put a little beside the shaft, would make the spinner wobble (owner).
 */
function onShaft(part, mesh) {
  const middle = bladesMiddle(part)
  const across = new THREE.Box3().setFromObject(part).getSize(new THREE.Vector3()).length()
  const beside = mesh.worldToLocal(middle.clone()).sub(mesh.worldToLocal(part.getWorldPosition(new THREE.Vector3())))
  if (Math.hypot(beside.x, beside.y) < across * .02) return part
  const pivot = new THREE.Group()
  part.parent.add(pivot)
  pivot.position.copy(part.parent.worldToLocal(middle))
  pivot.updateMatrixWorld(true)
  pivot.attach(part)
  return pivot
}

/**
 * How far a propeller turns in one frame at `speed` for `dt`: as fast as the plane flies, but never more than a
 * sixteenth of a turn, as blades that leap farther in a frame are seen shaking out of their shaft, or turning slowly
 * or backwards (owner: the Bf 109's three blades did not turn well).
 */
export const propellerTurn = (speed, dt) => Math.min(speed * dt, Math.PI / 8)

/** The states in which a plane has its wheels out, the parts of its model named gear-1, gear-2…; in flight it draws them up. */
const gearStates = new Set(['still', 'land'])

/** How high above a plane's middle its smoke trails, a share of its height: low on its fuselage (owner). */
const smokeHeight = .2

/**
 * How a warplane looks and sounds in 3D: its model where the body flies, nosed up as it pitches and banked as it rolls,
 * its propellers turning as fast as it flies, its own ones, `propeller-1`, `propeller-2`…, and the `propeller` given, set at
 * `propellerPlace`, or the blades of `discPropellers` over the discs its model has for them, smoke trailing once hit with `smokesBelow` of its health or less left, from the first hit by default, low on its fuselage, its engine while it flies and, when it comes down shot, the
 * blast and crash of its fall, its wreck burning and the scorch on the ground under it, which `impactAt(from, direction, far)` finds, as `worldQueries` gives; its bombs or rockets,
 * if it has them, and the blast and bang where each one bursts; the bombs its model carries outside, its parts named
 * bomb-1, bomb-2…, are gone from it one by one as it drops its first. Its wheels, if its model has them apart, are out only
 * as `gearStates` says. It only reads the body.
 */
export default class WarplaneModel {
  constructor(body, { mesh, propeller, propellerPlace = [0, .63, -.5], discPropellers, impactAt, smokesBelow = 1 }) {
    this.body = body
    this.smokesBelow = smokesBelow
    this.impactAt = impactAt
    this.mesh = mesh.clone()
    this.mesh.rotation.order = 'YXZ'
    this.mesh.updateMatrixWorld(true)
    this.propellers = partNames.propellerNamesOf(this.mesh).map(name => onShaft(this.mesh.getObjectByName(name), this.mesh))
    if (propeller) {
      const added = propeller.clone()
      added.position.set(propellerPlace[0], propellerPlace[1], propellerPlace[2] * body.size.length)
      this.mesh.add(added)
      this.propellers.push(added)
    }
    if (discPropellers) this.coverDiscs(discPropellers)
    // each turns about its own shaft: of its axes, the one nearest the line of flight, as its model may tilt it
    this.mesh.updateMatrixWorld(true)
    const meshInverse = this.mesh.matrixWorld.clone().invert()
    this.propellerAxes = this.propellers.map(part => {
      const inMesh = meshInverse.clone().multiply(part.matrixWorld)
      const along = axis => Math.abs(axis.clone().transformDirection(inMesh).z)
      return [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)]
        .reduce((best, axis) => along(axis) > along(best) ? axis : best)
    })
    this.bombs = []
    this.carried = []
    this.mesh.traverse(part => {
      if (partNames.isBomb(part.name)) this.carried.push(part)
    })
    this.carried.sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }))
    this.gear = []
    this.mesh.traverse(part => {
      if (partNames.isGear(part.name)) this.gear.push(part)
    })
    this.bursts = new Map()
    this.engineSound = new Sound('engine-aircraft.mp3', { volume: .25, loop: true, profile: 'engine', spatial: audioPoint(this) })
    this.crashSound = new Sound('metal-impact.mp3', { profile: 'impact', spatial: audioPoint(this) })
    this.sounds = [this.engineSound, this.crashSound]
    this.audioChildren = this.bombs
    this.seen = { hits: 0, crashed: false }
    import('/core3d/Particles.js').then(({ Explosion, Smoke, Fire }) => {
      this.explosion = new Explosion({ size: 4 })
      Object.assign(this, { Smoke, Fire })
      // a wreck that came down before the particles loaded still burns, unless it lies cold
      if (this.seen.crashed && !this.ended && !this.cold) this.lightFire()
    })
    this.wreckLook = wreckPaint(this.mesh)
    // the pilot some models seat in the cockpit is gone once the plane is shot down (owner)
    this.pilot = this.mesh.getObjectByName(partNames.pilot)
    this.place()
  }

  place() {
    const { body, mesh } = this
    mesh.position.set(body.x, body.y, body.z)
    mesh.rotation.set(body.pitch, body.yaw - Math.PI / 2, body.roll)
  }

  /** A model for each bomb of the pool, if it drops bombs, made the first time the pool has it; a bomb it carried, gone. */
  syncBombs() {
    const dropped = this.body.bombs?.launches ?? 0
    this.carried.forEach((bomb, i) => {
      bomb.visible = i >= dropped
    })
    for (const bomb of (this.body.bombs?.projectiles ?? []).slice(this.bombs.length)) {
      const kind = ordnanceLooks[this.body.ordnance?.name ?? 'bomb']
      this.look ??= kind.look()
      const model = new OrdnanceModel(bomb, this.look.clone(), kind)
      this.bombs.push(model)
      this.mesh.parent?.add(model.mesh)
      this.audioScene?.attach(model)
      this.bursts.set(bomb, bomb.bursts)
    }
  }

  /** Its wreck's fire, once the particles have loaded. */
  lightFire() {
    if (!this.Fire || this.fire) return
    this.fire = new this.Fire()
    this.mesh.parent?.add(this.fire.mesh)
  }

  /** A cold wreck, its `wreck` state: it lies without fire or smoke, as it does once they have died down, drawn torn and sooted. */
  get cold() {
    return this.body.state === 'wreck'
  }

  /**
   * The blast where the plane hits the ground, then its wreck burning and the scorch the ground keeps under it; a cold
   * wreck has only the scorch.
   */
  crash() {
    if (!this.cold) this.blast()
    this.scorchGround()
  }

  /** The bang and flash of the plane hitting the ground, and its wreck set burning. */
  blast() {
    const { body } = this
    const point = new THREE.Vector3(body.x, body.y, body.z)
    this.crashSound.play()
    this.audioScene?.emit('explosion.mp3', { profile: 'explosion', spatial: { position: point.clone() } })
    if (this.explosion) {
      this.explosion.reset({ pos: point, unitAngle: .2 })
      if (!this.explosion.mesh.parent) this.mesh.parent?.add(this.explosion.mesh)
    }
    this.lightFire()
  }

  /** The scorch the ground keeps under the wreck. */
  scorchGround() {
    const { body } = this
    const ground = this.impactAt?.({ x: body.x, y: body.y + body.size.height, z: body.z }, down, body.size.height * 3)
    if (!ground || !this.mesh.parent) return
    this.scorch = shootDecals(ground, { scene: this.mesh.parent, size: [scorchSize.least, scorchSize.most] })
    // the ground may move, as under a plane that flies on, and the scorch with it
    ground.object.attach(this.scorch)
  }

  /** The fire on the wreck stands upright however the wreck lies. */
  burn(dt, t) {
    const { body, fire } = this
    if (!fire) return
    fire.mesh.position.set(body.x, body.y + body.size.height / 2, body.z)
    fire.update(dt, t, { min: -body.size.height, max: 0 })
  }

  /** Where a bomb has burst since the last frame, the blast flares and bangs. */
  showBursts() {
    for (const { body: bomb } of this.bombs) {
      if (bomb.bursts === this.bursts.get(bomb)) continue
      this.bursts.set(bomb, bomb.bursts)
      const point = { x: bomb.x, y: bomb.y, z: bomb.z }
      if (this.explosion) {
        this.explosion.reset({ pos: new THREE.Vector3(point.x, point.y, point.z), unitAngle: .2 })
        if (!this.explosion.mesh.parent) this.mesh.parent?.add(this.explosion.mesh)
      }
      this.audioScene?.emit('explosion.mp3', { profile: 'ordnanceBurst', spatial: { position: point } })
    }
  }

  /**
   * Hides the discs of each engine, `engines` lists their names, and turns a copy of `mesh`, blades one metre across,
   * in their place: at the middle of the first, `across` metres wide or, without it, as wide as the widest. The parts
   * named are `hubs` instead, which stay seen, on a model whose propellers have hubs but no blades.
   */
  coverDiscs({ mesh, engines, across, hubs = false }) {
    this.mesh.updateMatrixWorld(true)
    const toMesh = this.mesh.matrixWorld.clone().invert()
    for (const names of engines) {
      const discs = names.map(name => {
        const disc = this.mesh.getObjectByName(name)
        if (!disc) throw new Error(`Missing aircraft propeller disc: ${name}`)
        disc.visible = hubs
        return new THREE.Box3().setFromObject(disc).applyMatrix4(toMesh)
      })
      const blades = mesh.clone()
      discs[0].getCenter(blades.position)
      blades.scale.setScalar(across ?? Math.max(...discs.map(disc => Math.max(...disc.getSize(new THREE.Vector3()).toArray()))))
      this.mesh.add(blades)
      this.propellers.push(blades)
    }
  }

  update(dt, t) {
    const { body } = this
    this.place()
    this.engineSound.setPlaying(engineRunning(body) && !body.landing)
    if (body.dead && !body.airborne && !this.seen.crashed) {
      this.seen.crashed = true
      this.crash()
    }
    if (this.cold) this.putOut()
    if (this.cold !== this.wreckShown) {
      this.wreckShown = this.cold
      if (this.cold) this.wreckLook.show()
      else this.wreckLook.hide()
    }
    if (this.pilot) this.pilot.visible = !body.dead && !this.cold
    this.burn(dt, t)
    const hurt = body.hitsTaken > 0 && body.health.current / body.health.maximum <= this.smokesBelow
    if ((hurt || body.dead) && !this.cold && !this.smoke && this.Smoke) {
      this.smoke = new this.Smoke()
      this.mesh.add(this.smoke.mesh)
      this.smoke.mesh.position.y += body.size.height * smokeHeight
      this.smoke.mesh.position.z += body.size.length * .4
    }
    // the smoke trails longer the more of its health it has lost, whatever its health
    this.smoke?.update(dt, t, { min: 5 * body.health.current / body.health.maximum - 5 })
    // its wheels are out only on the ground and as it comes down to land, drawn up in flight
    const wheelsOut = gearStates.has(body.state)
    this.gear.forEach(part => {
      part.visible = wheelsOut
    })
    // still or wrecked, its propellers stand still
    if (body.state !== 'still' && !this.cold)
      this.propellers.forEach((propeller, i) => propeller.rotateOnAxis(this.propellerAxes[i], -propellerTurn(body.speed, dt)))
    this.syncBombs()
    this.bombs.forEach(bomb => bomb.update())
    this.showBursts()
    this.explosion?.expand({ velocity: 1.1, maxRounds: 30 })
  }

  /** Its fire and smoke gone, as a wreck shot down before it lay cold. */
  putOut() {
    this.fire?.mesh.removeFromParent()
    this.smoke?.mesh.removeFromParent()
    this.fire = this.smoke = null
  }

  end() {
    this.ended = true
    this.wreckLook.dispose()
    this.bombs.forEach(bomb => bomb.mesh.removeFromParent())
    this.explosion?.mesh.removeFromParent()
    this.fire?.mesh.removeFromParent()
    this.scorch?.removeFromParent()
  }
}
