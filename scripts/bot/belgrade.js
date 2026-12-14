/**
 * The Liberation of Belgrade played by the difficulty bot (`scripts/bot.js`): the scene's own init and update run on
 * a game clock of 30 frames a second, and a tactic clicks where a player would, in place of the mouse.
 */
import './pictures.js'
import { canvas2d, viewport } from '/core/io/canvas2d.js'
import GameSession from '/core/runtime/GameSession.js'
import World from '/core/World.js'
import Belgrade from '/scenes/belgrade/Main.js'

const dt = 1 / 30
/** The longest a game may last, in seconds. */
const limit = 600
/** How few rounds he has left when he goes for a crate of ammunition he sees. */
const lowOnRounds = 8

/**
 * A player sees a German come out `reaction` seconds late, clicks once each `pace` seconds at most and misses one
 * click in `misses`; he fires first at the German out longest, opens a crate he sees once low on rounds, and throws a
 * Molotov cocktail at a German vehicle once it is in sight.
 */
const shooter = ({ reaction, pace, misses }) => (scene, look) => {
  if ((look.wait -= dt) > 0) return
  const { now } = scene.session.clock
  const seen = body => look.since.get(body) <= now - reaction
  const inView = x => x > scene.cameraX && x < scene.cameraX + scene.width
  for (const { body, view } of scene.occupiers)
    if (body.alive && inView((view.view ?? view).x)) look.since.set(body, look.since.get(body) ?? now)
    else look.since.delete(body)
  const { tank } = scene
  if (tank && !tank.destroyed && !tank.burning && scene.molotovs && inView(tank.x)) {
    look.wait = pace
    scene.throwMolotov(tank.x, tank.feet - 20 * scene.scale)
    return
  }
  let aim = null
  const crate = scene.crates.find(crate => crate.state === 'closed' && inView(crate.x))
  if (crate && scene.ammunition < lowOnRounds) aim = { x: crate.x, y: crate.feet - 18 * scene.scale }
  else {
    // where he would hit each German, but not one behind a vehicle or its wreck, which takes the round
    const at = ({ view: shown }) => {
      const view = shown.view ?? shown
      const { opening } = shown
      let y = scene.middleOf(shown)
      if (opening) y = Math.max(opening.top + 4, Math.min(opening.bottom - 4, y))
      return { x: view.x, y }
    }
    aim = scene.occupiers.filter(({ body }) => body.alive && look.since.has(body) && seen(body))
      .sort((a, b) => look.since.get(a.body) - look.since.get(b.body)).map(at)
      .find(({ x, y }) => !scene.tank?.contains(x, y)) ?? null
  }
  if (!aim || scene.reloadTime > 0) return
  look.wait = pace
  const off = Math.random() < misses ? 60 : 0
  scene.handleClick({ target: { closest: () => null }, pageX: aim.x + off - scene.cameraX, pageY: aim.y - scene.cameraY })
}

export const tactics = {
  /** A quick, sure player. */
  quick: shooter({ reaction: .5, pace: .4, misses: .15 }),
  /** A slower player who misses more. */
  slow: shooter({ reaction: .9, pace: .7, misses: .3 }),
}

function made() {
  const parent = Object.getPrototypeOf(Belgrade)
  Object.setPrototypeOf(Belgrade, class {})
  try {
    return new Belgrade()
  } finally {
    Object.setPrototypeOf(Belgrade, parent)
  }
}

/** Plays the game once with `tactic`, until it is won or lost or the `limit` passes, and tells how it went. */
export async function play({ tactic }) {
  Object.assign(canvas2d, { width: 1920, height: 1080 })
  viewport.required = { width: 1920, height: 400 }
  let outcome = null
  const scene = Object.assign(made(), {
    session: new GameSession(), world: new World(), ui: { ended: false, outro: null, showMessage() {} },
    sceneAudio: { output: { preload() {} }, emit() {} }, syncSounds() {}, cameraY: 0,
    victory: text => {
      outcome ??= { won: true, text }
    },
    defeat: text => {
      outcome ??= { won: false, text }
    },
    lose: text => {
      outcome ??= { won: false, text: text ?? 'the player fell' }
    },
  })
  scene.init()
  scene.session.start()
  const look = { wait: 0, since: new Map() }

  let time = 0
  for (; time < limit; time += dt) {
    if (outcome) break
    tactic(scene, look)
    scene.session.update(dt)
    scene.world.handleInput(dt)
    scene.update(dt, time)
    if (Math.round(time / dt) % 30 === 0)
      await new Promise(resolve => {
        setImmediate(resolve)
      })
  }
  const result = {
    ...outcome ?? { won: false, text: `not over in ${limit} s` }, time,
    health: scene.health.current / scene.health.maximum, street: scene.stageIndex + 1, fallen: scene.fallen,
    score: scene.poeni,
  }
  scene.session.finish()
  scene.world.end()
  scene.session.dispose()
  return result
}
