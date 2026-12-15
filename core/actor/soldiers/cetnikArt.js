import { chetnikMixed } from '../uniforms.js'
import { chetnikTrenchArt } from './frontStandingArt.js'
import { gunSounds } from '/core/actor/gunSounds.js'

// Cell measurements are reproduced by scripts/prepare-cetnik-art.py.
const width = 232
const height = 164
const gutter = 4
const anchor = { x: 112, y: 154 }
/** 144 pixels make his 1.8 m; his body's box is 0.9 m wide. */
const bounds = [76, 10, 148, 154]

/** Each round of a burst, its two recoil frames; rafal.mp3 holds five reports. */
const round = { frameColumns: [1, 2], ms: [55, 55] }

/**
 * A Chetnik seen from the side, his steps (`motion`, `step` ms a frame) covering `stride` metres a cycle at the pace of
 * his body.
 */
function sideArt(src, muzzle, motion, step, stride, attack, sound = gunSounds.rifle.shot) {
  return { uniform: chetnikMixed, firearm: 'mauserM24', view: 'side', src, width, height, gutter, anchor, bounds, standingPixels: 144, stride, sound, soundVolume: .25,
    clips: {
      idle: { row: 0, ms: [320, 280, 320, 280], loop: true },
      [motion]: { row: 1, ms: [step, step, step, step], loop: true },
      attack: { row: 2, ...attack, muzzle },
      dead: { row: 3, ms: [100, 140, 160, 200] },
      hit: { row: 4, ms: [80, 90, 100, 130] },
    } }
}

/**
 * A Chetnik seen from the front, his steps covering `stride` metres a cycle; he aims in the first frame of his
 * firing, and a burst's recording holds five reports. His box, 180 pixels tall standing, was measured on his picture.
 */
function frontArt(src, [x, y], motion, stride, attack, sound) {
  return { uniform: chetnikMixed, firearm: 'mauserM24', view: 'front', src, width: 224, height: 212, gutter: 4, anchor: { x: 112, y: 196 },
    bounds: [67, 16, 157, 196], standingPixels: 180, stride, sound, soundVolume: .25,
    ...sound === gunSounds.burst.shot && { shotsPerSound: gunSounds.burst.reports },
    clips: {
      idle: { row: 0, ms: [700, 700, 700, 700], loop: true },
      [motion.name]: { row: 1, ms: motion.ms, loop: true },
      aim: { row: 2, frameColumns: [0], ms: [1000], loop: true },
      attack: { row: 2, ...attack, muzzle: { x, y, flash: .12 } },
      hit: { row: 3, ms: [80, 90, 100, 130] },
      dead: { row: 4, ms: [100, 140, 200, 320] },
    } }
}

/** The walks of the Chetnik of the trenches, right and left, shared by both of his views; his box measured on his picture. */
const chetnikTrenchBounds = [75, 16, 165, 196]
const chetnikTrenchWalk = { ...chetnikTrenchArt, view: 'side', bounds: chetnikTrenchBounds,
  clips: { walk: chetnikTrenchArt.clips.walkRight, walkLeft: chetnikTrenchArt.clips.walkLeft } }

/** The Chetnik of the trenches seen from the front, ready for the shared view of a soldier. */
const chetnikTrenchFront = {
  ...chetnikTrenchArt, bounds: chetnikTrenchBounds,
  clips: {
    idle: chetnikTrenchArt.clips.idle,
    aim: { row: 3, frameColumns: [0], ms: [1000], loop: true },
    attack: { ...chetnikTrenchArt.clips.attack, muzzle: { x: chetnikTrenchArt.muzzle[0], y: chetnikTrenchArt.muzzle[1], flash: .12 } },
    hit: chetnikTrenchArt.clips.hit,
    dead: chetnikTrenchArt.clips.dead,
  },
  parts: [chetnikTrenchWalk],
}

export const chetnikRiflemanArt = {
  uniform: chetnikTrenchArt.uniform, firearm: 'mauserM24', view: 'side',
  src: 'game-ready/vojnici/cetnik-strelac-bocno-matched.webp', width: 288, height: 224, gutter: 4,
  anchor: { x: 144, y: 208 }, bounds: [99, 28, 189, 208], standingPixels: 180,
  stride: chetnikTrenchArt.stride, sound: gunSounds.rifle.shot, soundVolume: .25,
  clips: {
    idle: { row: 0, frameColumns: [0], ms: [1000], loop: true },
    aim: { row: 1, frameColumns: [0], ms: [1000], loop: true },
    attack: { row: 1, ms: [130, 70, 120, 140], muzzle: { x: 240, y: 66 } },
    hit: { row: 2, ms: [80, 90, 100, 130] },
    dead: { row: 3, ms: [120, 180, 200, 300] },
  },
  parts: [chetnikTrenchWalk],
}
export const chetnikAssaultArt = sideArt('game-ready/vojnici/cetnik-jurisnik.webp', { x: 199, y: 48 }, 'run', 95, 1.52,
  { ms: [110, 65, 100, 140] })
export const chetnikGunnerArt = { ...sideArt('game-ready/vojnici/cetnik-mitraljezac.webp', { x: 212, y: 40 }, 'walk', 160,
  .77, round, gunSounds.burst.shot), shotsPerSound: gunSounds.burst.reports, firearm: 'zb26' }

export const chetnikAssaultFrontArt = frontArt('game-ready/vojnici/cetnik-jurisnik-spreda.webp', [111, 65],
  { name: 'walk', ms: [150, 150, 150, 150] }, 1.5, { ms: [100, 70, 100, 130] }, gunSounds.rifle.shot)
export const chetnikGunnerFrontArt = { ...frontArt('game-ready/vojnici/cetnik-mitraljezac-spreda.webp', [114, 64],
  { name: 'run', ms: [100, 100, 100, 100] }, 1, round, gunSounds.burst.shot), firearm: 'zb26' }

/** One identity, two separately drawn views. */
export const chetnikRiflemanViews = { front: chetnikTrenchFront, side: chetnikRiflemanArt }
export const chetnikAssaultViews = { side: chetnikAssaultArt, front: chetnikAssaultFrontArt }
export const chetnikGunnerViews = { side: chetnikGunnerArt, front: chetnikGunnerFrontArt }
