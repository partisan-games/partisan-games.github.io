import * as THREE from 'three'
import { createFirTree } from '/core3d/geometry/trees.js'
import { bodyBox } from '/core3d/helpers.js'
import { texts } from '/scenes/texts.js'
import { defence } from './defence.js'
import { lineZ, ostrelj } from './settings.js'

/**
 * The young fir felled across the line, lying on its branches, its butt to its `side`, pushed `progress` of the way
 * off the line by the riders of `scene`, as far as `clear` of it on the other side; the work at it: its `crew`, whether
 * it is `cleared` and, with them back aboard, `done`. They walk `beside` the line, past the widest car, and climb up
 * from `below` the flat wagons' side.
 */
export default class FelledFir {
  constructor(scene) {
    this.scene = scene
    const { cars } = scene
    const { at, side, size } = defence.tree
    const scale = size / 10, { slim } = ostrelj.firs
    this.mesh = createFirTree({ size })
    this.mesh.scale.set(scale * slim, scale, scale * slim)
    // its top away from its butt, across the line
    this.mesh.rotation.set(0, 0, side * Math.PI / 2)
    const half = car => new THREE.Box3().setFromObject(car).max.x
    const widest = Math.max(...cars.map(half))
    const flat = half(cars[ostrelj.train.indexOf('narrow-flatcar')])
    Object.assign(this, { z: lineZ(at), progress: 0, crew: [], called: false, cleared: false, done: false,
      clear: widest + .3, beside: widest + .5, below: flat + .25 })
    this.lay()
  }

  /** Where the train stands before the fir, its locomotive `short` of it. */
  get stop() {
    const { at, short } = defence.tree
    return at + this.scene.front - short
  }

  /** Whether the train stands before the fir. */
  get trainBefore() {
    const { speed, travel } = this.scene
    return speed === 0 && Math.abs(travel - this.stop) <= 1
  }

  /** The fir as far off the line as it has been pushed, its branches on the ground. */
  lay() {
    const { side, butt } = defence.tree
    const x = side * (butt - (butt + this.clear) * this.progress)
    this.mesh.position.set(x, this.scene.heightAt(x, this.z) + .6, this.z)
  }

  /**
   * Called out once it comes out of the haze; with the train standing before it, the two foremost riders get down and
   * push it off the line, another taking the place of one who falls, the loader last. It moves as fast as those
   * pushing it, and the train stands until they are back aboard, whistling as it stops and as it goes on.
   */
  update(dt) {
    const { scene } = this
    if (this.done) return
    if (!this.called && defence.tree.at - scene.travel < ostrelj.visibility.clear) {
      this.called = true
      scene.ui.showMessage(texts.ostrelj.tree)
    }
    if (!this.trainBefore) return
    if (!this.warned) {
      this.warned = true
      scene.sounds.whistle('stop')
    }
    // the riders' work there waits for its clips; the train stands before the fir until it is done
    if (!scene.fighters.learned.fight) return
    // where the fir lies, in the train's own coordinates, which stay as it stands
    this.local ??= new THREE.Vector3(0, 0, this.z).applyMatrix4(scene.ashore).z
    const working = () => this.crew.filter(hand => hand.body.alive && hand.task !== 'aboard').length
    while (!this.cleared && working() < 2) {
      const boarder = this.nextPusher()
      if (!boarder) break
      this.crew.push(this.getDown(boarder))
    }
    for (const hand of this.crew) if (hand.body.alive) this.work(hand, dt)
    this.done = this.cleared && !working()
    if (this.done) scene.sounds.whistle('go')
  }

  /** The rider to go to the fir next: the foremost of the living still aboard, the loader only when none else is. */
  nextPusher() {
    const free = this.scene.boarders.filter(boarder => boarder.body.alive && !this.crew.some(hand => hand.boarder === boarder))
    return free.filter(({ loader }) => !loader).sort((a, b) => a.body.z - b.body.z)[0] ?? free[0]
  }

  /**
   * A rider stops firing, puts his gun down on the wagon, and sets out for the fir: off the wagon on his side, along
   * the train, round the locomotive's front and to the fir's butt, where he stands beside the other.
   */
  getDown(boarder) {
    const { scene } = this
    const { body, man } = boarder
    const at = scene.controllers.indexOf(boarder.defender)
    if (at >= 0) scene.controllers.splice(at, 1)
    const { crouched } = body
    body.crouched = false
    const { anim } = scene.fighters.models.get(body), { weapon } = anim
    scene.fighters.putDownGun(body, scene.train.mesh)
    const { side, butt } = defence.tree, { local: z, beside } = this
    const path = [{ x: man.side * beside, z: body.z }, { x: man.side * beside, z: z + 2.5 }, { x: side * (butt + 1), z: z + 1.5 },
      { x: side * (butt + .5), z: z + (this.crew.length % 2 ? .35 : -.35) }]
    return { boarder, body, weapon, crouched, duck: anim.actions.crouch, task: 'out', path }
  }

  /**
   * A rider's work at the fir: running out; pushing it, its butt before him, as it moves; running back, once it
   * is off the line; climbing up onto his wagon; and back at his place, his gun in his hands, he fights on.
   */
  work(hand, dt) {
    const { scene } = this
    const { body, boarder } = hand
    const { anim } = scene.fighters.models.get(body)
    const { side, seconds } = defence.tree
    const own = boarder.man.side, { place } = boarder
    if (hand.task === 'out') {
      if (!walkAlong(body, hand.path, true)) return
      hand.task = 'push'
      // he faces the fir across the line, his push his crouch
      body.yaw = side > 0 ? Math.PI : 0
      anim.actions.crouch = anim.actions.push
      body.crouched = true
    } else if (hand.task === 'push') {
      if (!this.cleared) {
        this.progress = Math.min(1, this.progress + dt / seconds / 2)
        this.cleared = this.progress === 1
        this.lay()
      }
      body.x = this.mesh.position.x + side * .5
      if (!this.cleared) return
      hand.task = 'back'
      body.crouched = false
      hand.path = [{ x: own * this.beside, z: this.local + 2.5 }, { x: own * this.beside, z: place.z },
        { x: own * this.below, z: place.z }]
    } else if (hand.task === 'back') {
      if (!walkAlong(body, hand.path, true)) return
      hand.task = 'climb'
      body.yaw = own > 0 ? Math.PI : 0
      fitClimb(body, scene.fighters.models.get(body), scene.floorHeight() - body.groundAt(body.x, body.z))
    } else if (hand.task === 'climb') {
      // a wound puts his climb off
      if (!hand.climbing) {
        body.attack('climb')
        hand.climbing = body.swing?.kind === 'climb'
        return
      }
      if (body.swing) return
      body.x = own * .75
      body.y = body.groundAt(body.x, body.z) + body.size.height / 2
      hand.task = 'home'
      hand.path = [{ x: place.x, z: place.z }]
    } else if (hand.task === 'home' && walkAlong(body, hand.path)) {
      hand.task = 'aboard'
      anim.hold(hand.weapon)
      anim.actions.crouch = hand.duck
      body.yaw = boarder.yaw
      body.crouched = hand.crouched
      // the loader goes back to the gun, the others to the fight
      if (boarder.defender) scene.controllers.push(boarder.defender)
    }
  }
}

/** Walks `body`, or runs him, through the points of `path`, dropping each he reaches; whether he has reached the last. */
function walkAlong(body, path, running = false) {
  while (path.length && Math.hypot(path[0].x - body.x, path[0].z - body.z) < .15) path.shift()
  if (!path.length) {
    body.steer({})
    return true
  }
  body.face(path[0])
  body.steer({ ahead: 1, running })
  return false
}

/**
 * The climb of `body`, shown by `model`, fitted to take his feet `rise` metres up, onto his wagon's floor, from the
 * height the clip's wall would take them.
 */
function fitClimb(body, { anim, mesh }, rise) {
  const clip = anim.actions.climb.getClip()
  const probe = new THREE.AnimationMixer(anim.mixer.getRoot())
  probe.clipAction(clip).setLoop(THREE.LoopOnce, 1).play()
  const feetAt = time => {
    probe.setTime(time)
    return bodyBox(mesh).min.y
  }
  const climbs = feetAt(clip.duration - 1e-3) - feetAt(0)
  probe.stopAllAction()
  probe.uncacheRoot(probe.getRoot())
  const fitted = clip.clone()
  const hips = fitted.tracks.find(({ name }) => name.endsWith('Hips.position'))
  const start = hips.values[1], share = rise / climbs
  hips.values = hips.values.map((value, i) => i % 3 === 1 ? start + (value - start) * share : value)
  anim.actions.climb = anim.mixer.clipAction(fitted)
  body.actions.climb = fitted.duration
}
