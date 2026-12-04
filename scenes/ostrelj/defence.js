/**
 * The defence of the train beyond Oštrelj ([KONTEKST](../../docs/KONTEKST.md#partisan-railway)): four stretches of
 * the line, each `from` and `to` metres the train has travelled from the station, which it runs at its own `speed` in
 * metres a second, slowest up the stony plateau. It gathers speed by `accel` and brakes by `brake` metres a second
 * squared; it stops `water.seconds` at the water station, and before a living miner by the line, `miner.short` metres
 * short of him, until he falls. The fight is won once it has travelled `length`.
 */
export const defence = {
  stretches: [
    { name: 'forest', from: 0, to: 420, speed: 9 },
    { name: 'plateau', from: 420, to: 780, speed: 5 },
    { name: 'cut', from: 780, to: 1080, speed: 6 },
    { name: 'hamlet', from: 1080, to: 1500, speed: 4 },
  ],
  length: 1500,
  accel: 1.1, brake: 1.5,
  water: { at: 1300, seconds: 20 },
  // at the foot of the cut, far enough aside that the gunner sees him past the cars ahead
  miner: { at: 1010, x: 6, short: 45 },
  // the enemies come up `ahead` metres before the train reaches them, and those still alive leave `behind` metres
  // after it has passed, out of the fight
  ahead: 170, behind: 90,
  // each enemy `at` metres down the line, `x` metres to its side, behind his `cover`, of `covers`
  ambushes: [
    { at: 150, x: -24, cover: 'rocks' }, { at: 165, x: -30, cover: 'rocks' }, { at: 230, x: 26, cover: 'rocks' },
    { at: 300, x: -20, cover: 'rocks' }, { at: 340, x: 22, cover: 'rocks' }, { at: 360, x: 30, cover: 'rocks' },
    { at: 470, x: -22, cover: 'wall' }, { at: 480, x: -26, cover: 'wall' }, { at: 540, x: 24, cover: 'sandbags' },
    { at: 600, x: -30, cover: 'wall' }, { at: 650, x: 20, cover: 'wall' }, { at: 700, x: -24, cover: 'sandbags' },
    { at: 720, x: 28, cover: 'wall' },
    { at: 830, x: -11, cover: 'rocks' }, { at: 870, x: 11, cover: 'rocks' }, { at: 900, x: -12, cover: 'rocks' },
    { at: 950, x: 12, cover: 'rocks' }, { at: 990, x: -11, cover: 'rocks' },
    { at: 1150, x: -18, cover: 'crates' }, { at: 1200, x: 20, cover: 'wall' }, { at: 1260, x: -22, cover: 'crates' },
    { at: 1290, x: 18, cover: 'crates' }, { at: 1310, x: -20, cover: 'wall' }, { at: 1330, x: 24, cover: 'wall' },
    { at: 1380, x: -18, cover: 'crates' },
  ],
  // the walls of the cut rise `height` metres from `foot` to `rim` either side of the line
  cut: { foot: 5, rim: 10, height: 6 },
  // the hamlet's houses, `at` down the line and `x` aside, each of a `kind` of the town houses, its front to the line
  houses: [{ at: 1140, x: -30, kind: 'old-house' }, { at: 1230, x: 34, kind: 'rock-house' },
    { at: 1290, x: -14, kind: 'cabin' }, { at: 1350, x: 32, kind: 'simple-house' }, { at: 1420, x: -32, kind: 'old-house' }],
}

/**
 * What each cover is: how `high` it stands, how wide `across` the line of fire, and whether it `stops` a shot. Wood
 * and planks let rounds through; stone and sandbags do not.
 */
export const covers = {
  rocks: { high: 1.2, across: 2.5, stops: true },
  wall: { high: 1.1, across: 4, stops: true },
  sandbags: { high: 1.1, across: 2.6, stops: true },
  crates: { high: .8, across: 1.6, stops: false },
}

/** The stretch of the line the train is on, `travel` metres from the station. */
export const stretchAt = travel => defence.stretches.find(({ to }) => travel < to) ?? defence.stretches.at(-1)

/**
 * The train's speed after `dt` seconds at `speed`, `travel` metres down the line: it gathers speed up to its stretch's,
 * and brakes so as to stand at the first of `stops`, places down the line it must stop at, still ahead of it.
 */
export function nextSpeed(speed, travel, dt, stops = [], { accel, brake } = defence) {
  const [stop] = stops.filter(at => at >= travel).sort((a, b) => a - b)
  let wanted = stretchAt(travel).speed
  if (stop !== undefined) wanted = Math.min(wanted, Math.sqrt(2 * brake * Math.max(0, stop - travel - .5)))
  if (speed < wanted) return Math.min(wanted, speed + accel * dt)
  return Math.max(wanted, speed - brake * dt)
}
