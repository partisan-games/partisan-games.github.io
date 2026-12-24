/**
 * The Battle for Krupanj played by the difficulty bot (`scripts/bot.js`): the scene's own init and update run on a game
 * clock of 30 frames a second, and a tactic walks the grenadier round the mines to the bunker in place of the arrows.
 */
import { sized } from './pictures.js'

const { default: Krupanj } = await import('/scenes/krupanj/Main.js')

const dt = 1 / 30
/** Game seconds after which a run that has not ended counts as lost: past the scene's own time. */
const limit = 40
/** The side of a square of the walking grid, in pixels. */
const cell = 10
/** How often a player looks again and changes the arrows he holds, in seconds; a guess, not measured on players. */
const reaction = .15
/** How near a square of his way he counts as there, in pixels: as far as he glides in a look or two. */
const reached = 40

/**
 * The squares from the grenadier's to the bunker's, round the mines kept `margin` pixels clear of his body, by the
 * shortest way over the grid, the diagonals included; null if there is none.
 */
function route(scene, margin) {
  const { projection, player, bunker, mine } = scene
  const yard = { width: Math.max(...mine.map(m => m.x), bunker.x, projection.point(player).x) + 100,
    height: Math.max(...mine.map(m => m.y), bunker.y, projection.point(player).y) + 100 }
  const columns = Math.ceil(yard.width / cell), rows = Math.ceil(yard.height / cell)
  const halfX = projection.length(player.size.length) / 2 + margin, halfY = projection.length(player.size.width) / 2 + margin
  const blocked = (column, row) => {
    const x = column * cell, y = row * cell
    return mine.some(m => m.alive && Math.abs(m.x - x) < halfX + m.width / 2 && Math.abs(m.y - y) < halfY + m.height / 2)
  }
  const at = ({ x, y }) => [Math.round(x / cell), Math.round(y / cell)]
  const [startColumn, startRow] = at(projection.point(player)), [goalColumn, goalRow] = at(bunker)
  const key = (column, row) => row * columns + column
  const cost = new Map([[key(startColumn, startRow), 0]]), from = new Map()
  const open = [[startColumn, startRow]]
  while (open.length) {
    open.sort((a, b) => cost.get(key(...b)) - cost.get(key(...a)))
    const [column, row] = open.pop()
    if (Math.abs(column - goalColumn) <= 1 && Math.abs(row - goalRow) <= 1) {
      const path = [{ x: goalColumn * cell, y: goalRow * cell }]
      for (let k = key(column, row); k !== undefined; k = from.get(k)) path.unshift({ x: (k % columns) * cell, y: Math.floor(k / columns) * cell })
      return path
    }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const c = column + dx, r = row + dy
      if (c < 0 || r < 0 || c >= columns || r >= rows || blocked(c, r)) continue
      const next = cost.get(key(column, row)) + Math.hypot(dx, dy)
      if (next >= (cost.get(key(c, r)) ?? Infinity)) continue
      cost.set(key(c, r), next)
      from.set(key(c, r), key(column, row))
      open.push([c, r])
    }
  }
  return null
}

/**
 * Walks the grenadier along his way round the mines, kept `margin` pixels clear of them, to the bunker: he holds the
 * arrows toward the next square of it, looking again every `reaction` seconds.
 */
const walker = margin => (scene, keys, plan) => {
  plan.path ??= route(scene, margin) ?? []
  if ((plan.wait -= dt) > 0) return
  plan.wait = reaction
  const { x, y } = scene.projection.point(scene.player)
  while (plan.path.length > 1 && Math.hypot(plan.path[0].x - x, plan.path[0].y - y) < reached) plan.path.shift()
  const [next] = plan.path
  Object.assign(keys, { left: false, right: false, up: false, down: false })
  if (!next) return
  const dx = next.x - x, dy = next.y - y, near = cell / 3
  keys.right = dx > near
  keys.left = dx < -near
  keys.down = dy > near
  keys.up = dy < -near
}

export const tactics = {
  /** A careful player's: keeps well clear of the mines. */
  careful: walker(20),
  /** A bold player's: brushes past them. */
  bold: walker(4),
}

/** The scene with none of the page a scene takes over: its constructor runs on a parent that does nothing. */
function made() {
  const parent = Object.getPrototypeOf(Krupanj)
  Object.setPrototypeOf(Krupanj, class {})
  try {
    return new Krupanj()
  } finally {
    Object.setPrototypeOf(Krupanj, parent)
  }
}

/** Plays the level once with `tactic`, until it is won or lost or the `limit` passes, and tells how it went. */
export async function play({ tactic }) {
  const { default: GameSession } = await import('/core/runtime/GameSession.js')
  const { default: World } = await import('/core/World.js')
  let outcome = null
  const scene = Object.assign(made(), {
    session: new GameSession(), world: new World(), ui: { ended: false, outro: null, showMessage() {} },
    sceneAudio: { output: { preload() {} }, emit() {} }, syncSounds() {},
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
  // the pictures load, so the mines and the bunker have their sizes
  await sized([scene.bunker, ...scene.mine])
  scene.session.start()
  scene.input.end?.()
  const keys = { left: false, right: false, up: false, down: false, attack: false, end() {} }
  scene.controllers.find(controller => controller.input).input = keys
  const plan = { wait: 0 }

  let time = 0
  for (; time < limit; time += dt) {
    if (outcome) break
    tactic(scene, keys, plan)
    scene.session.update(dt)
    scene.world.handleInput(dt)
    scene.update(dt, time)
  }
  const { x, y } = scene.projection.point(scene.player)
  const result = {
    ...outcome ?? { won: false, text: `not over in ${limit} s` }, time,
    health: scene.player.health.current / scene.player.health.maximum,
    left: Math.round(Math.hypot(scene.bunker.x - x, scene.bunker.y - y) / scene.projection.pxPerMeter),
    mines: scene.mine.length, found: plan.path?.length > 0,
  }
  scene.session.finish()
  scene.world.end()
  scene.session.dispose()
  return result
}
