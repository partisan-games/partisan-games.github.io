/**
 * The Uprising in Montenegro played against the computer by the difficulty bot (`scripts/bot.js`), in turns: the
 * scene's own init and update run on a game clock of 30 frames a second, and a tactic aims the partisan mortar in
 * place of the keys, as the computer aims its own, from where each shot of its lands.
 */
import { sized } from './pictures.js'
import { canvas2d, viewport } from '/core/io/canvas2d.js'
import GameSession from '/core/runtime/GameSession.js'
import World from '/core/World.js'
import CannonAI from '/core/gameplay/controllers/CannonAI.js'
import Uprising from '/scenes/uprising/Main.js'

const dt = 1 / 30
/** The longest a match may last, in seconds. */
const limit = 900

/**
 * A player aims as the computer does, from where his shots land, and lets fire go within a `spread` of the power he
 * means as his held key charges it at 12 a second: within 2 % as a sure hand, 4 % as most, 6 % as a hasty one.
 */
export const tactics = {
  steady: { spread: .02 },
  average: { spread: .04 },
  shaky: { spread: .06 },
}

function made() {
  const parent = Object.getPrototypeOf(Uprising)
  Object.setPrototypeOf(Uprising, class {})
  try {
    return new Uprising()
  } finally {
    Object.setPrototypeOf(Uprising, parent)
  }
}

/** Plays a match once with `tactic`, until it is won or lost or the `limit` passes, and tells how it went. */
export async function play({ tactic: { spread } }) {
  Object.assign(canvas2d, { width: 1920, height: 1080 })
  viewport.required = { width: 1920, height: 400 }
  let outcome = null
  const sound = { play() {}, stop() {} }
  const scene = Object.assign(made(), {
    session: new GameSession(), world: new World(), canvas: canvas2d,
    ui: { ended: false, outro: null, showMessage() {}, clearIntro() {}, showScreen() {}, hideScreen() {},
      messageElement: { replaceChildren() {} }, turnSound: sound, victorySound: sound, sounds: [] },
    keyboard: { isDown: () => false, reset() {} },
    sceneAudio: { output: { preload() {} }, emit() {} }, syncSounds() {}, gameLoop: { start() {} }, focusCanvas() {},
    cameraX: 0, cameraY: 0,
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
  scene.init()
  await sized([scene.bunker])
  scene.start()
  const gunner = () => new CannonAI({ cannon: scene.guns[0], target: scene.guns[1], clock: scene.session.clock, spread })
  let player = gunner()

  let time = 0
  for (; time < limit; time += dt) {
    if (outcome) break
    if (scene.roundWinner !== null) {
      scene.nextRound()
      player = gunner()
    }
    // he looks where his shot fell before he aims the next
    if (player.lastShot && !scene.guns[0].hasActiveShot) player.observeShot()
    if (scene.canShoot(0)) player.update()
    scene.session.update(dt)
    scene.world.handleInput(dt)
    scene.update(dt, time)
    if (Math.round(time / dt) % 30 === 0)
      await new Promise(resolve => {
        setImmediate(resolve)
      })
  }
  const result = { ...outcome ?? { won: false, text: `not over in ${limit} s` }, time, score: scene.score.join(':') }
  scene.session.finish()
  scene.world.end()
  scene.session.dispose()
  return result
}
