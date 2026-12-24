import { AnimationMixer, Group, LoopOnce } from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { loadedModel } from '/core3d/assets/models.js'
import optimizeGeometry from '/core3d/assets/optimizeGeometry.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'
import { bareHandClips } from '/core3d/actor/characters/armedWith.js'
import { poseClips } from '/core3d/actor/characters/poses.js'
import { meshModel as germanLowpoly } from '/core3d/actor/derived/ww2/GermanLowpoly.js'
import { germanClothDress } from './germanCloth.js'
import LimbPace from './LimbPace.js'
import { meshModel as milkaLowpoly } from '/core3d/actor/derived/ww2/MilkaLowpoly.js'
import { packed } from '/core3d/actor/derived/ww2/partisanFigure.js'
import { figureOf } from '/core3d/actor/looks/lookBook.js'

const { file, angle, prefix, size, ownPictures, motionHips } = germanLowpoly
/**
 * The low-poly body the enemies share, without his helmet (owner, 2026-12-19), with the clips of one who waits standing
 * or sitting, and falls.
 */
export const civilianModel = { file, angle, prefix, size, ownPictures, motionHips,
  animDict: { stand: bareHandClips.idle, sit: poseClips.ground, walk: bareHandClips.walk, dead: bareHandClips.dead } }

/**
 * A woman fleeing with what she could carry: Milka's low-poly body, seen only from the air, for every one of them
 * (owner, 2026-12-20), in Milka's clothes, with no cap and no arms, a pack on her back (owner, 2026-12-15).
 */
const woman = (() => {
  const model = { ...milkaLowpoly, animDict: civilianModel.animDict }
  const { outfit } = figureOf('milka')
  return packed({ models: [model], description: { model, dress: mesh => dressFighter(mesh, outfit) } })
})()
/** Every model a civilian may need loaded. */
export const models = [civilianModel, ...woman.models]

/**
 * The clothes of the refugees, as peasants wore them: coat or blouse, trousers or skirt, and a hat or head scarf, as
 * colours over the figure's own (owner: dark greys and browns, coats and scarves).
 */
const clothes = [
  { coat: 0x4e4236, trousers: 0x3b3833, head: 0x2b2724 },
  { coat: 0x5d5a52, trousers: 0x46403a, head: 0x3a3530 },
  { coat: 0x2f2b2a, trousers: 0x2f2b2a, head: 0xd9d3c3 },
  { coat: 0x6b4f3a, trousers: 0x3a2f2a, head: 0x2a2525 },
  { coat: 0x262222, trousers: 0x262222, head: 0x262222 },
]
const menDresses = clothes.map(germanClothDress)

/**
 * One who fled the towns, a woman every other one, a man dressed in one of `clothes` between: waiting in a refuge, standing or `sitting` on the
 * ground, turned `turn` round, or walking on in a column; when the body falls, so does the figure, and it lies where
 * it fell.
 */
export default class CivilianModel {
  constructor(body, { look = 0, sitting = false, walk = false, turn = 0 } = {}) {
    this.body = body
    const isWoman = look % 2 === 0
    const prepared = loadedModel(isWoman ? woman.description.model : civilianModel)
    this.figure = clone(prepared)
    if (isWoman) woman.description.dress(this.figure)
    else menDresses[(look - 1) / 2 % menDresses.length](this.figure)
    optimizeGeometry(this.figure)
    this.mesh = new Group().add(this.figure)
    this.mesh.rotation.y = turn
    this.mixer = new AnimationMixer(this.figure)
    const clip = name => prepared.userData.animations.find(animation => animation.name === civilianModel.animDict[name])
    this.waiting = this.mixer.clipAction(clip(walk ? 'walk' : sitting ? 'sit' : 'stand')).play()
    // so that a refuge does not breathe as one
    this.waiting.time = Math.random() * this.waiting.getClip().duration
    this.falling = this.mixer.clipAction(clip('dead')).setLoop(LoopOnce, 1)
    this.falling.clampWhenFinished = true
    this.fallen = false
    this.limbPace = new LimbPace(this.mesh)
    this.update(0)
  }

  update(dt) {
    const { body, mesh } = this
    if (!body.alive && !this.fallen) {
      this.fallen = true
      this.falling.reset().play()
      this.waiting.crossFadeTo(this.falling, .2, false)
    }
    mesh.position.set(body.x, body.y - body.size.height / 2, body.z)
    const limbs = this.limbPace.due(dt)
    if (limbs !== null) this.mixer.update(limbs)
  }

  end() {
    this.mixer.stopAllAction()
    this.mixer.uncacheRoot(this.figure)
  }
}
