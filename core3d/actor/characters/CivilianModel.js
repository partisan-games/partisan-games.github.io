import { AnimationMixer, Group, LoopOnce } from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { loadedModel } from '/core3d/assets/models.js'
import optimizeGeometry from '/core3d/assets/optimizeGeometry.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'
import { bareHandClips } from '/core3d/actor/characters/armedWith.js'
import { poseClips } from '/core3d/actor/characters/poses.js'
import { description as partisanLowpoly } from '/core3d/actor/derived/ww2/PartisanLowpoly.js'
import { jela, milka } from '/core3d/actor/derived/ww2/PartisanWomen.js'
import { packed } from '/core3d/actor/derived/ww2/partisanFigure.js'
import { figureOf } from '/core3d/actor/looks/lookBook.js'

const { file, angle, prefix, size } = partisanLowpoly.model
/** The lightest figure of a man the games have, with the clips of one who waits standing or sitting, and falls. */
export const civilianModel = { file, angle, prefix, size,
  animDict: { stand: bareHandClips.idle, sit: poseClips.ground, walk: bareHandClips.walk, dead: bareHandClips.dead } }

/**
 * Women fleeing with what they could carry: the two lightest partisan women in their own clothes, with no cap and no
 * arms, each with a pack on her back (owner, 2026-12-15).
 */
const women = [[milka, 'milka'], [jela, 'jela']].map(([woman, character]) => {
  const model = { ...woman.description.model, animDict: civilianModel.animDict }
  const { outfit } = figureOf(character)
  return packed({ models: [model], description: { model, dress: mesh => dressFighter(mesh, outfit) } })
})
/** Every model a civilian may need loaded. */
export const models = [civilianModel, ...women.flatMap(woman => woman.models)]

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
const textures = new Map()

/**
 * One who fled the towns, a woman every other one, a man dressed in one of `clothes` between: waiting in a refuge, standing or `sitting` on the
 * ground, turned `turn` round, or walking on in a column; when the body falls, so does the figure, and it lies where
 * it fell.
 */
export default class CivilianModel {
  constructor(body, { look = 0, sitting = false, walk = false, turn = 0 } = {}) {
    this.body = body
    const woman = look % 2 ? null : women[look / 2 % women.length]
    const prepared = loadedModel(woman?.description.model ?? civilianModel)
    this.figure = clone(prepared)
    if (woman) woman.description.dress(this.figure)
    else {
      const { coat, trousers, head } = clothes[(look - 1) / 2 % clothes.length]
      dressFighter(this.figure, { 'army.green': coat, 'navy.blue': trousers, avocado: trousers }, textures, head)
    }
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
    this.mixer.update(dt)
  }

  end() {
    this.mixer.stopAllAction()
    this.mixer.uncacheRoot(this.figure)
  }
}
