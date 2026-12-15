/**
 * Trieste Operation played by the difficulty bot (`scripts/bot.js`): the scene's own init, prepare, start and update
 * run on a game clock of 30 frames a second. One player alone takes the tank, which the scene's column tank drives as a
 * player would, or the plane, which the computer's own escort pilot flies in place of the keys; the computer takes the other.
 */
import { sized } from './pictures.js'
import { canvas2d } from '/core/io/canvas2d.js'
import GameSession from '/core/runtime/GameSession.js'
import World from '/core/World.js'
import Trieste from '/scenes/trieste/Main.js'
import TankKeys from '/core/gameplay/controllers/TankKeys.js'
import PlaneKeys from '/core/gameplay/controllers/PlaneKeys.js'
import EscortPilot from '/core/gameplay/controllers/EscortPilot.js'

const dt = 1 / 30
/** Game seconds after which a run that has not ended counts as lost: the road takes three minutes at full pace. */
const limit = 400

/** The player in the tank, driving and firing as a gunner does; or in the plane, flown as the computer's escort pilot. */
export const tactics = {
  gunner: { vehicle: 'tank', player: scene => scene.columnTank() },
  plane: {
    vehicle: 'plane',
    player: scene => new EscortPilot(scene.partisanPlane, { fighters: scene.fighters,
      ground: () => scene.hostiles.filter(({ sort }) => sort !== 'plane').map(({ body }) => body),
      inView: body => scene.inView(body) }),
  },
}

/** The scene with none of the page a scene takes over: its constructor runs on a parent that does nothing. */
function made() {
  const parent = Object.getPrototypeOf(Trieste)
  Object.setPrototypeOf(Trieste, class {})
  try {
    return new Trieste()
  } finally {
    Object.setPrototypeOf(Trieste, parent)
  }
}

/** Plays the road once with `tactic`, until it is won or lost or the `limit` passes, and tells how it went. */
export async function play({ tactic: { vehicle, player } }) {
  Object.assign(canvas2d, { width: 1920, height: 400 })
  let outcome = null
  const scene = Object.assign(made(), {
    session: new GameSession(), world: new World(),
    ui: { ended: false, showMessage() {}, clearIntro() {} },
    sceneAudio: { output: { preload() {} }, emit() {} }, syncSounds() {}, gameLoop: { start() {} }, focusCanvas() {},
    lockPointer() {}, cameraX: 0, cameraY: 0, keyboard: { pressed: {} },
    victory: text => {
      outcome ??= { won: true, text }
    },
    defeat: text => {
      outcome ??= { won: false, text }
    },
    lose: text => {
      outcome ??= { won: false, text }
    },
  })
  await scene.init()
  const preparing = scene.prepare(vehicle)
  await sized(scene.children.filter(child => child.image))
  await preparing
  const keys = scene.controllers.findIndex(controller => controller instanceof TankKeys || controller instanceof PlaneKeys)
  scene.controllers[keys].input?.end?.()
  scene.controllers[keys] = player(scene)
  scene.start()

  let time = 0
  for (; time < limit; time += dt) {
    if (outcome) break
    scene.session.update(dt)
    scene.world.handleInput(dt)
    scene.update(dt, time)
    if (Math.round(time / dt) % 30 === 0)
      await new Promise(resolve => {
        setImmediate(resolve)
      })
  }
  const { tank, partisanPlane } = scene
  const result = {
    ...outcome ?? { won: false, text: `not over in ${limit} s` }, time,
    tank: tank.health.current / tank.health.maximum, plane: partisanPlane.health.current / partisanPlane.health.maximum,
    // how far along the road the column came, as a share of it
    road: scene.cameraX / scene.levelLength, score: scene.score,
  }
  scene.session.finish()
  scene.world.end()
  scene.session.dispose()
  return result
}
