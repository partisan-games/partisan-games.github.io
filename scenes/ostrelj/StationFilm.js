import * as THREE from 'three'
import { uiTexts } from '/ui/texts.js'
import { currentStyleClasses } from '/ui/styles.js'
import { readSetting, saveSetting } from '/ui/settings.js'
import { icons } from '/core/io/icons.js'
import { stretchAt } from './defence.js'
import { ostrelj, poses } from './settings.js'
import { stationSounds } from './stationSounds.js'

/** Where the camera stands and what it looks at, each second of its shots before the train leaves. */
const shots = ['stand', 'look'].map((_, k) => new THREE.CubicInterpolant(ostrelj.camera.shots.map(([second]) => second),
  ostrelj.camera.shots.flatMap(shot => shot[k + 1]), 3, new Float32Array(3)))
export const lastShot = ostrelj.camera.shots.at(-1)[0]
/** The saved setting that the player has watched the picture of the station to its end once, and so may skip it. */
const filmSeen = 'ostreljIntroSeen'

/**
 * The picture of the station before the fight, in `scene`: the late fighter's eyes as the camera, the riders boarding,
 * the station seeing the train off, and the button that skips it for one who has watched it to its end once.
 */
export default class StationFilm {
  constructor(scene) {
    this.scene = scene
  }

  /** A button that skips the picture, until it ends, if it has been watched to its end on this browser (owner). */
  offerSkip() {
    if (!readSetting(filmSeen)) return
    const { button } = currentStyleClasses()
    this.skipButton = Object.assign(document.createElement('button'), {
      className: `${button} bottom-right`, innerHTML: `<span class="icon">${icons.continue}</span> ${uiTexts.skipIntro}`,
    })
    this.skipButton.addEventListener('click', () => this.skip())
    document.body.append(this.skipButton)
    this.scene.session.scope.add(() => this.skipButton.remove())
  }

  /** The picture skipped: the riders aboard and the train under way, reaching the fight on the next frame. */
  skip() {
    const { scene } = this
    this.skipButton?.remove()
    for (const boarder of scene.boarders) {
      const { body, place, yaw, rests } = boarder
      Object.assign(body, { x: place.x, z: place.z, yaw, crouched: rests })
      body.y = body.groundAt(place.x, place.z) + body.size.height / 2
      boarder.aboard = true
    }
    scene.time = Math.max(scene.time, lastShot)
    scene.travel = ostrelj.camera.cut
    scene.speed = stretchAt(scene.travel).speed
    scene.departsAt = 0
    scene.placeTrain(scene.travel)
  }

  /** The picture watched to its end, so it may be skipped from now on. */
  close() {
    this.skipButton?.remove()
    saveSetting(filmSeen, true)
  }

  /**
   * The camera follows the late fighter's eyes through his shots while the train stands, his head bobbing as he
   * walks, and from the last turns after the train as it leaves.
   */
  update() {
    const { camera, time, travel, train } = this.scene
    const { bob, steps, turn } = ostrelj.camera
    const at = time => new THREE.Vector3().fromArray(shots[0].evaluate(Math.min(time, lastShot)))
    const [stand, look] = [at(time), new THREE.Vector3().fromArray(shots[1].evaluate(Math.min(time, lastShot)))]
    const pace = Math.min(1, stand.distanceTo(at(time - .1)) / .13)
    stand.y += Math.abs(Math.sin(time * steps * Math.PI)) * bob * pace
    // a step on the gravel each time his head is lowest
    const step = Math.floor(time * steps)
    if (pace > .3 && step !== this.lastStep) {
      const { steps } = stationSounds
      this.scene.sceneAudio.emit(steps[Math.floor(Math.random() * steps.length)], { profile: 'ambience', beforeStart: true, volume: 1 })
    }
    this.lastStep = step
    camera.position.copy(stand)
    camera.lookAt(look.lerp(new THREE.Vector3(0, 1.5, train.mesh.position.z), THREE.MathUtils.smoothstep(travel, 0, turn)))
  }

  /** Each rider sets out at his time, walks to his place and, there, turns out and takes his pose. */
  walkBoarders() {
    for (const boarder of this.scene.boarders) {
      const { body, place, leaves } = boarder
      if (boarder.aboard || this.scene.time < leaves) continue
      if (Math.hypot(place.x - body.x, place.z - body.z) < .12) {
        body.steer({})
        Object.assign(body, { x: place.x, z: place.z, yaw: boarder.yaw, crouched: boarder.rests })
        boarder.aboard = true
        continue
      }
      body.face(place)
      body.steer({ ahead: 1 })
    }
  }

  /** Everyone staying at the station: the crowd, the staff's men and the watcher on the bank. */
  get staying() {
    const { crowd, escort, watcher } = this.scene
    return [...crowd, ...escort, watcher]
  }

  /**
   * As the train sets out, everyone staying at the station is to salute it, each at his own time, and to make his
   * gestures after it only later, so none is in a gesture as his salute comes.
   */
  seeOff() {
    const { randFloat } = THREE.MathUtils
    const [least, most] = ostrelj.cheer
    for (const body of this.staying) {
      body.saluteAt = this.scene.time + randFloat(0, ostrelj.salute.within)
      body.shoutAt = body.saluteAt + randFloat(least, most)
    }
  }

  /**
   * Each man staying at the station salutes the train at his time, standing up to it, one with a gun in his hands
   * putting it down first, at his own pace and as long as he holds it; on a slow connection, once its clip has come.
   */
  salute() {
    const { scene } = this
    if (!scene.fighters.learned.farewell) return
    const { randFloat } = THREE.MathUtils
    const { pace: [slow, fast], held: [shortest, longest] } = ostrelj.salute
    for (const body of this.staying) {
      if (body.saluteAt === undefined || scene.time < body.saluteAt) continue
      body.saluteAt = undefined
      scene.fighters.putDownGun(body)
      const clip = scene.fighters.models.get(body).anim.actions.salute
      const pace = randFloat(slow, fast)
      clip.setEffectiveTimeScale(pace)
      body.actions.salute = clip.getClip().duration / pace * randFloat(shortest, longest)
      body.attack('salute')
      this.standUp(body)
    }
  }

  /**
   * One who sat or lay stays standing after his salute while the train leaves (owner), and cheers it standing, with
   * a standing man's shout.
   */
  standUp(body) {
    if (!poses[body.pose].rest) return
    const { actions } = this.scene.fighters.models.get(body).anim
    body.crouched = false
    body.pose = 'stand'
    actions.special = actions[poses.stand.gesture]
    body.actions.special = actions.special.getClip().duration
  }

  /**
   * The crowd and the staff's men see the moving train off, each who has a gesture making it now and then, at his own
   * times, once their clips have come.
   */
  cheer() {
    const { scene } = this
    if (!scene.fighters.learned.farewell) return
    const [least, most] = ostrelj.cheer
    for (const body of [...scene.crowd, ...scene.escort]) {
      if (!poses[body.pose].gesture) continue
      body.shoutAt ??= scene.time + THREE.MathUtils.randFloat(0, most / 2)
      if (scene.time < body.shoutAt) continue
      body.attack('special')
      body.shoutAt = scene.time + THREE.MathUtils.randFloat(least, most)
    }
  }
}
