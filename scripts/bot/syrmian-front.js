/**
 * The Syrmian Front played against the computer by the difficulty bot (`scripts/bot.js`): the scene's own init and
 * update run on a game clock of 30 frames a second, and the partisan tank is driven as the computer drives its own.
 * The battlefields follow each other on from one match to the next, as in the game.
 */
import './pictures.js'
import { canvas2d, viewport } from '/core/io/canvas2d.js'
import GameSession from '/core/runtime/GameSession.js'
import World from '/core/World.js'
import TankAI, { tankAI } from '/core/gameplay/controllers/TankAI.js'
import Syrmia from '/scenes/syrmian-front/Main.js'

const dt = 1 / 30
/** The longest a match may last, in seconds. */
const limit = 900

/** A player drives and fires as the computer does, laying his gun again each `fireWait` seconds. */
export const tactics = {
  /** A player as quick at his gun as the computer at its quickest. */
  steady: { fireWait: tankAI.fireWait },
  /** A player a second slower at his gun. */
  slow: { fireWait: tankAI.fireWait + 1 },
}

function made() {
  const parent = Object.getPrototypeOf(Syrmia)
  Object.setPrototypeOf(Syrmia, class {})
  try {
    return new Syrmia()
  } finally {
    Object.setPrototypeOf(Syrmia, parent)
  }
}

/** Plays a match once with `tactic`, until it is won or lost or the `limit` passes, and tells how it went. */
export async function play({ tactic: { fireWait } }) {
  Object.assign(canvas2d, { width: 1920, height: 1080 })
  viewport.required = { width: 1920, height: 400 }
  let outcome = null
  const sound = { play() {}, stop() {} }
  const scene = Object.assign(made(), {
    session: new GameSession(), world: new World(), canvas: canvas2d,
    ui: { ended: false, outro: null, showMessage() {}, showScreen() {}, hideScreen() {},
      messageElement: { replaceChildren() {} }, victorySound: sound, sounds: [] },
    keyboard: { isDown: () => false, reset() {}, pressed: {} },
    sceneAudio: { output: { preload() {} }, emit() {} }, syncSounds() {}, focusCanvas() {}, cameraX: 0, cameraY: 0,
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
  scene.session.start()
  const battlefields = []
  const drive = () => {
    battlefields.push(scene.battlefield)
    const { clock } = scene.session
    scene.controllers[0] = new TankAI(scene.tenk, { clock, targets: scene.tenk.targets, fireWait })
  }
  drive()

  let time = 0
  for (; time < limit; time += dt) {
    if (outcome) break
    if (scene.roundWinner !== null) {
      scene.nextRound()
      drive()
    }
    scene.session.update(dt)
    scene.world.handleInput(dt)
    scene.update(dt, time)
    if (Math.round(time / dt) % 30 === 0)
      await new Promise(resolve => {
        setImmediate(resolve)
      })
  }
  const result = { ...outcome ?? { won: false, text: `not over in ${limit} s` }, time, score: scene.score.join(':'),
    battlefields: battlefields.join(' ') }
  scene.session.finish()
  scene.world.end()
  scene.session.dispose()
  return result
}
