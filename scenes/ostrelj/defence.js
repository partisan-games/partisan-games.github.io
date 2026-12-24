import { MathUtils } from 'three'

const { smoothstep } = MathUtils

/**
 * The defence of the train beyond Oštrelj ([IGRE](README.md#partisan-railway)): four stretches of
 * the line, each `from` and `to` metres the train has travelled from the station, which it runs at its own `speed` in
 * metres a second, slowest up the stony plateau. It gathers speed by `accel` and brakes by `brake` metres a second
 * squared; it stops at the water station until it has taken water for `water.seconds` and the station's ambush has
 * fallen, `minerShort` metres short of a living miner by the line, until he falls, and before the fir felled across
 * the line, until its riders have pushed it off and are back aboard (`tree`). Past the water station a plane
 * attacks it ([AirAttack](AirAttack.js)) until the train reaches the front at Bihać, at `length`, where the fight is won.
 */
export const defence = {
  stretches: [
    { name: 'forest', from: 0, to: 540, speed: 9 },
    { name: 'plateau', from: 540, to: 900, speed: 5 },
    { name: 'cut', from: 900, to: 1200, speed: 6 },
    { name: 'hamlet', from: 1200, to: 1620, speed: 4 },
  ],
  length: 1620,
  accel: 1.1, brake: 1.5,
  water: { at: 1420, seconds: 20 },
  minerShort: 45,
  /**
   * The fir the enemy has felled across the line in the forest (owner), `at` metres down it: the train stands with its
   * locomotive `short` of it, and two riders get down, put their guns down on the wagon, and push it lengthwise off
   * the line by its butt, which lies `butt` metres `side` of the line, -1 left or 1 right, till it is clear of the
   * train on the other side, in `seconds` if both push, under the fire of the ambush there. It is a young fir,
   * `size` of the shared fir's. While the train stands before it, the Germans come at it in `waves` from both sides,
   * each man `along` the line from the fir, beside the standing train, and `x` aside, as the station's: the first as it stands, each next `lull`
   * seconds after the last has fallen, till the riders are back aboard, the strongest attack of the forest (owner).
   */
  tree: { at: 490, short: 6, side: 1, butt: 1.6, seconds: 25, size: 2, lull: 3,
    waves: [
      [{ along: -30, x: -14, cover: 'logs' }, { along: -18, x: 16, cover: 'stump' }, { along: -5, x: -18, cover: 'stump' }],
      [{ along: -38, x: 15, cover: 'logs' }, { along: -25, x: -13, cover: 'stump' }, { along: -12, x: 20, cover: 'logs' },
        { along: 0, x: -16, cover: 'logs' }],
      [{ along: -35, x: -20, cover: 'logs' }, { along: -22, x: 14, cover: 'stump' }, { along: -10, x: -15, cover: 'logs' },
        { along: -2, x: 17, cover: 'stump' }],
    ] },
  // a group opens fire together as the train comes within `open` metres of its first man, and each man still alive
  // is out of the fight once it is `behind` metres past him, a machine gunner only farther, as he fires on at its back
  open: 70, behind: 20, nestBehind: 45,
  /**
   * The ambushes on the way, close enough that the next opens fire before the last is left behind, so the firing never
   * stops (owner): each group `at` metres down the line,
   * each of its men `along` the line from there and `x` metres to its side, behind his `cover` of `lineCovers`. A man
   * is a German rifleman unless he is another `soldier` of `coverSoldiers`, a `bomber` of `bombers` crouched on the rim
   * of the cut with no cover, or the `miner`, kneeling by the rail, whom a comrade calls out. The sides change from
   * group to group, so the gunner keeps turning.
   */
  groups: [
    // the forest: two Germans left, then three by the felled fir, on both sides of the train as it stands before it,
    // at the edge of the firs 13-25 m from the line: every ambush is close to it (owner)
    { at: 220, men: [{ along: 0, x: -13, cover: 'logs' }, { along: 20, x: -17, cover: 'stump' }] },
    { at: 300, men: [{ along: 0, x: 15, cover: 'stump' }, { along: 15, x: 19, cover: 'logs' }] },
    { at: 380, men: [{ along: 0, x: -14, cover: 'logs' }, { along: 10, x: 16, cover: 'stump' }, { along: 18, x: -20, cover: 'stump' }] },
    { at: 455, men: [{ along: 0, x: 14, cover: 'logs' }, { along: 12, x: -16, cover: 'stump' }, { along: 25, x: 25, cover: 'logs' }] },
    // the plateau: riflemen behind dry walls and rocks, a machine gun nest on the rise to the right, with riflemen
    { at: 545, men: [{ along: 0, x: 13, cover: 'rocks' }, { along: 10, x: -15, cover: 'wall' }, { along: 20, x: 14, cover: 'wall' }] },
    { at: 650, men: [{ along: 0, x: -12, cover: 'wall' }, { along: 8, x: -14, cover: 'wall' }, { along: 15, x: -13, cover: 'rocks' },
      { along: 20, x: -16, cover: 'wall' }] },
    { at: 735, men: [{ along: 0, x: 14, cover: 'rocks' }, { along: 12, x: -13, cover: 'wall' }, { along: 22, x: 16, cover: 'rocks' }] },
    { at: 815, men: [{ along: 0, x: 18, cover: 'sandbags', soldier: 'germanNest' }, { along: 5, x: 12, cover: 'wall' },
      { along: 10, x: 14, cover: 'rocks' }, { along: 15, x: 15, cover: 'wall' }, { along: 15, x: -13, cover: 'rocks' }] },
    // the cut: bombers on its rims over the train, riflemen there, and the miner before the bridge
    { at: 905, men: [{ along: 0, x: -12, cover: 'rocks' }, { along: 12, x: 11, cover: 'rocks' }] },
    { at: 985, men: [{ along: 0, x: -11, bomber: 'german' }, { along: 15, x: 12, cover: 'rocks' }, { along: 40, x: 11, bomber: 'german' },
      { along: 60, x: -12, cover: 'rocks' }, { along: 85, x: -11, bomber: 'german' }, { along: 100, x: 12, cover: 'rocks' },
      { along: 135, x: -12, cover: 'rocks' }, { along: 140, x: 12, cover: 'rocks' }, { along: 145, x: 6, miner: true }] },
    // past the cut, either side of the bridge
    { at: 1195, men: [{ along: 0, x: 12, cover: 'rocks' }, { along: 12, x: -13, cover: 'logs' },
      { along: 40, x: 12, cover: 'rocks' }] },
    // the hamlet: Chetniks behind its fences and hay, and nearer the station
    { at: 1300, men: [{ along: 0, x: 8, cover: 'fence', soldier: 'chetnik' }, { along: 10, x: 11, cover: 'hay', soldier: 'chetnik' },
      { along: 18, x: -9, cover: 'fence', soldier: 'chetnik' }, { along: 26, x: -12, cover: 'hay', soldier: 'chetnik' },
      { along: 35, x: 10, cover: 'logs', soldier: 'chetnik' }] },
    { at: 1365, men: [{ along: 0, x: -10, cover: 'fence', soldier: 'chetnik' }, { along: 12, x: 11, cover: 'hay', soldier: 'chetnik' }] },
  ],
  /**
   * The ambush at the water station, `waves` of Chetniks from both sides, each man `along` the line from it and `x`
   * aside, as a group's: the first as the train stands, each next `lull` seconds after the last has fallen, 3
   * since the bot won 14 games of 20 at 6 (owner, 2026-12-18); the last with a machine gun in the barn.
   */
  station: {
    lull: 3,
    waves: [
      [{ along: -20, x: 9, cover: 'fence' }, { along: -10, x: -10, cover: 'hay' }, { along: 10, x: 12, cover: 'logs' },
        { along: 25, x: -8, cover: 'fence' }],
      [{ along: -30, x: -13, cover: 'hay' }, { along: -15, x: 15, cover: 'fence' }, { along: 0, x: -11, cover: 'fence' },
        { along: 18, x: 10, cover: 'hay' }, { along: 30, x: -14, cover: 'logs' }],
      [{ along: 5, x: 15, cover: 'barn', soldier: 'chetnikNest' }, { along: -25, x: 9, cover: 'fence' },
        { along: -12, x: -12, cover: 'hay' }, { along: 15, x: -9, cover: 'fence' }, { along: 25, x: 11, cover: 'logs' },
        { along: 35, x: -13, cover: 'hay' }],
    ].map(wave => wave.map(man => ({ soldier: 'chetnik', ...man }))),
  },
  // the line climbs the plateau `rise` metres, and the country round it with it, so it runs on at that height
  grade: { rise: 12 },
  // where the line runs on an embankment `lift` metres over the valley floor, which falls away from its bed
  embankments: [{ from: 150, to: 270, lift: 1.5 }, { from: 420, to: 510, lift: 1.2 }],
  // where it runs through a cut, its walls rising `height` metres from `foot` to `rim` either side of the line: two
  // shallow cuts in the forest and the deep cut before the bridge, its stretch
  cuts: [{ from: 290, to: 390, foot: 3, rim: 8, height: 2.2 }, { from: 900, to: 1200, foot: 5, rim: 10, height: 6 }],
  // an embankment or a cut eases in and out over its first and last `ends` metres
  ends: 30,
  // past the deep cut a creek crosses the line `at` metres down it, `depth` metres under its bed and as deep for
  // `inner` metres either side of its middle, the banks rising to the line's height `outer` metres from it; the line
  // crosses it on a wooden trestle bridge
  creek: { at: 1220, depth: 5.5, inner: 2, outer: 8.5 },
  // the hamlet's houses, `at` down the line and `x` aside, each of a `kind` of the town houses, its front to the line;
  // the cabin by the water station stands behind the station's men
  houses: [{ at: 1260, x: -30, kind: 'old-house' }, { at: 1350, x: 34, kind: 'rock-house' },
    { at: 1410, x: -24, kind: 'log-cabin' }, { at: 1470, x: 32, kind: 'simple-house' }, { at: 1540, x: -32, kind: 'old-house' }],
}

const ease = (travel, { from, to }) => smoothstep(travel, from, from + defence.ends) * (1 - smoothstep(travel, to - defence.ends, to))

/** How high the country lies `travel` metres down the line, up the plateau's grade. */
export function gradeAt(travel) {
  const { from, to } = defence.stretches.find(({ name }) => name === 'plateau')
  return smoothstep(travel, from, to) * defence.grade.rise
}

/** How far over the country the line's bed is raised `travel` metres down the line, on an embankment. */
export const liftAt = travel => defence.embankments.reduce((most, bank) => Math.max(most, ease(travel, bank) * bank.lift), 0)

/** How high the rails are `travel` metres down the line. */
export const trackHeight = travel => gradeAt(travel) + liftAt(travel)

/** How steeply the rails climb `travel` metres down the line, metres up a metre along it. */
export const slopeAt = travel => (trackHeight(travel + 1) - trackHeight(travel - 1)) / 2

/** How high the walls of a cut stand `aside` metres from the line, `travel` metres down it. */
export const cutAt = (aside, travel) => defence.cuts.reduce((most, cut) =>
  Math.max(most, ease(travel, cut) * smoothstep(Math.abs(aside), cut.foot, cut.rim) * cut.height), 0)

/** How far the creek's bed lies under the line's `travel` metres down it, the whole valley across. */
export const creekAt = travel => {
  const { at, depth, inner, outer } = defence.creek
  return depth * (1 - smoothstep(Math.abs(travel - at), inner, outer))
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

/**
 * The train `dt` seconds on from `travel` at `speed`, `{ speed, travel }`, braking for `stops` as `nextSpeed`, but never
 * past the first of them still ahead: a long frame, as on a slow phone, would carry it beyond, where it no longer stops.
 */
export function advance(speed, travel, dt, stops = []) {
  const next = nextSpeed(speed, travel, dt, stops)
  const stop = Math.min(...stops.filter(at => at >= travel))
  const moved = travel + next * dt
  return moved < stop ? { speed: next, travel: moved } : { speed: 0, travel: Math.max(travel, stop) }
}

/** Where each man of `group` stands down the line, `{ man, at }`. */
export const menOf = group => group.men.map(man => ({ man, at: group.at + man.along }))
