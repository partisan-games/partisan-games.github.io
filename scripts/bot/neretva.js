/**
 * The Battle of the Neretva played by the difficulty bot (`scripts/bot.js`): the scene's own init and update run on a
 * game clock of 30 frames a second, and a tactic clicks where a player would, in place of the mouse.
 */
import { sized } from './pictures.js'
import { canvas2d, viewport } from '/core/io/canvas2d.js'
import GameSession from '/core/runtime/GameSession.js'
import World from '/core/World.js'
import Neretva from '/scenes/neretva/Main.js'

const dt = 1 / 30
/** The longest a game may last, in seconds: the hold, the crossing and some to spare. */
const limit = 300

/**
 * A player sees a soldier risen or a plane come in `reaction` seconds late, clicks once each `pace` seconds at most,
 * and misses one click in `misses`; he fires first at the plane, then at the soldier up longest, who fires first.
 */
const shooter = ({ reaction, pace, misses }) => (scene, look) => {
  if ((look.wait -= dt) > 0) return
  const seen = body => (look.since.get(body) ?? Infinity) <= scene.session.clock.now - reaction
  const { now } = scene.session.clock
  for (const { body, fighter } of scene.sveSvabe)
    if (fighter.risen) look.since.set(body, look.since.get(body) ?? now)
    else look.since.delete(body)
  const { plane } = scene.airAttack
  if (plane?.body.alive && plane.view.visible) look.since.set(plane.body, look.since.get(plane.body) ?? now)
  let aim = null
  if (plane?.body.alive && plane.view.visible && plane.view.width && seen(plane.body)) {
    aim = plane.view
    look.atPlanes++
  } else {
    const up = scene.sveSvabe.filter(({ body, fighter }) => fighter.risen && seen(body))
      .sort((a, b) => look.since.get(a.body) - look.since.get(b.body))[0]
    aim = up?.cover
  }
  if (!aim) return
  look.wait = pace
  // a miss lands a little beside the target
  const off = Math.random() < misses ? aim.width : 0
  scene.handleClick({ target: { closest: () => null }, pageX: (aim.x + off) * viewport.scale, pageY: aim.y * viewport.scale })
}

export const tactics = {
  /** A quick, sure player. */
  quick: shooter({ reaction: .5, pace: .4, misses: .15 }),
  /** A slower player who misses more. */
  slow: shooter({ reaction: .9, pace: .7, misses: .3 }),
}

function made() {
  const parent = Object.getPrototypeOf(Neretva)
  Object.setPrototypeOf(Neretva, class {})
  try {
    return new Neretva()
  } finally {
    Object.setPrototypeOf(Neretva, parent)
  }
}

/** Plays the level once with `tactic`, until it is won or lost or the `limit` passes, and tells how it went. */
export async function play({ tactic }) {
  Object.assign(canvas2d, { width: 1920, height: 1080 })
  viewport.required = { width: 1920, height: 400 }
  let outcome = null
  const scene = Object.assign(made(), {
    session: new GameSession(), world: new World(), ui: { ended: false, outro: null, showMessage() {} },
    sceneAudio: { output: { preload() {} }, emit() {} }, syncSounds() {}, cameraX: 0, cameraY: 0,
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
  const covers = army => army ? [...army.near, ...army.far].map(({ cover }) => cover) : []
  await sized([...covers({ near: scene.bliziRovovi, far: scene.daljiRovovi }), ...covers(scene.chetniks)])
  scene.session.start()
  const look = { wait: 0, since: new Map(), atPlanes: 0, bombs: 0 }
  const { onBomb } = scene.airAttack
  scene.airAttack.onBomb = point => {
    look.bombs++
    onBomb(point)
  }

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
    health: scene.health.current / scene.health.maximum, hits: scene.pogoci, left: Math.ceil(scene.preostaloVreme),
    // how often he fired at a plane, and how many bombs fell
    atPlanes: look.atPlanes, bombs: look.bombs,
  }
  scene.session.finish()
  scene.world.end()
  scene.session.dispose()
  return result
}
