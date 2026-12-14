/**
 * Moon Landing played by the difficulty bot (`scripts/bot.js`): the scene's own init and update run on a game clock of
 * 30 frames a second, and a tactic fires the lander's jets in place of the arrows.
 */
import * as THREE from 'three'
import GameSession from '/core/runtime/GameSession.js'
import World from '/core/World.js'
import MoonLanding from '/scenes/moon-landing/Main.js'

const dt = 1 / 30
/** Game seconds after which a flight that has not ended counts as lost. */
const limit = 120
/**
 * How a player flies: he looks again every `reaction` seconds and holds the keys he chose till then; guesses, not
 * measured on players.
 */
const reaction = .3
/** How far off, in metres a second, he may judge the lander's speed, down and across, by eye; a guess. */
const misjudge = { down: .8, across: .5 }
const guess = spread => (Math.random() * 2 - 1) * spread
/** The metres a second across he lets the lander drift at most, and how many a second he wants per metre off the pad. */
const drift = 3, closing = .5
/** The metres a second he lets the lander fall at the last, landing gently, short of the 2.4 that breaks it. */
const touchdown = 1.6

/**
 * Brings the lander over the pad and down onto it: across it closes on the pad as it moves, down it falls at most
 * `fall` metres a second per metre above the pad, but never faster than `fastest` nor, at the last, than `touchdown`.
 */
const pilot = ({ fall, fastest }) => ({ lander, platform }, keys, look) => {
  if ((look.wait -= dt) > 0) return
  look.wait = reaction
  const pad = platform.position.y + platform.height
  const above = lander.position.y - pad
  const off = platform.position.x - lander.position.x
  const wanted = THREE.MathUtils.clamp(off * closing, -drift, drift) + (Math.abs(off) < 3 ? platform.speed : 0)
  // the left key's jet pushes the lander toward +x, the right one's toward -x
  const across = lander.velocity.x + guess(misjudge.across), down = lander.velocity.y + guess(misjudge.down)
  keys.left = across < wanted - .3
  keys.right = across > wanted + .3
  // he lets it down only once it is over the pad, keeping it high till then
  const sinking = Math.abs(off) < 2 ? Math.min(fastest, Math.max(touchdown, above * fall)) : .5
  keys.down = down < -sinking
}

export const tactics = {
  /** A careful player's: lets the lander down slowly. */
  careful: pilot({ fall: .3, fastest: 2 }),
  /** A hasty player's: drops fast and brakes late. */
  hasty: pilot({ fall: .8, fastest: 5 }),
}

/**
 * The scene with its own fields, but none of the page a scene takes over: its constructor runs on a parent that does
 * nothing.
 */
function made() {
  const parent = Object.getPrototypeOf(MoonLanding)
  Object.setPrototypeOf(MoonLanding, class {})
  try {
    return new MoonLanding()
  } finally {
    Object.setPrototypeOf(MoonLanding, parent)
  }
}

/** Plays the level once with `tactic`, until it is won or lost or the `limit` passes, and tells how it went. */
export async function play({ tactic }) {
  let outcome = null
  const scene = Object.assign(made(), {
    session: new GameSession(), world: new World(), scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(),
    ui: { ended: false }, sceneAudio: { output: { preload() {} }, emit() {} }, syncSounds() {},
    victory: text => {
      outcome ??= { won: true, text }
    },
    defeat: text => {
      outcome ??= { won: false, text }
    },
  })
  await scene.init()
  scene.session.start()
  const { lander } = scene
  const platform = scene.world.objects.find(object => object !== lander && 'playerOnPlatform' in object)
  lander.input.end()
  const keys = { left: false, right: false, down: false, keyPressed: false, end() {} }
  lander.input = keys
  const look = { wait: 0 }

  let time = 0
  for (; time < limit; time += dt) {
    if (outcome) break
    tactic({ lander, platform }, keys, look)
    keys.keyPressed = keys.left || keys.right || keys.down
    scene.session.update(dt)
    scene.world.handleInput(dt)
    scene.update(dt, time)
  }
  const result = {
    ...outcome ?? { won: false, text: `not over in ${limit} s` }, time,
    fuel: lander.fuel, fall: -lander.velocity.y,
  }
  scene.session.finish()
  scene.world.end()
  scene.session.dispose()
  return result
}
