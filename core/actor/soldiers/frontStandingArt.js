import { germanField, chetnikField } from '../uniforms.js'

// Measurements of the art, kept by hand.
export const germanTrenchArt = {
  uniform: germanField, firearm: 'kar98k',
  view: 'front',
  src: 'game-ready/vojnici/nemac-u-rovu.webp', width: 240, height: 212, gutter: 4,
  anchor: { x: 120, y: 196 }, standingPixels: 180, pixelsPerMetre: 100, muzzle: [120, 58], stride: 1.3,
  cover: { top: 16, height: 76 }, sound: 'rafal.mp3', soundLoops: true,
  clips: {
    idle: { row: 0, ms: [1000] },
    walkLeft: { row: 1, ms: [180, 180, 180, 180], loop: true },
    walkRight: { row: 2, ms: [180, 180, 180, 180], loop: true },
    attack: { row: 3, ms: [60, 60, 60, 60], loop: true },
    hit: { row: 4, ms: [80, 80, 80, 100] },
    dead: { row: 5, ms: [120, 180, 200, 300] },
  },
}

/** The chetnik seen from the front, in the same standard clips. */
export const chetnikTrenchArt = {
  uniform: chetnikField, firearm: 'mauserM24',
  view: 'front',
  src: 'game-ready/vojnici/cetnik-strelac-spreda-outline.webp', width: 240, height: 212, gutter: 4,
  anchor: { x: 120, y: 196 }, standingPixels: 180, pixelsPerMetre: 100, muzzle: [120, 70], stride: 1.3,
  cover: { top: 16, height: 76 }, sound: 'rifle.mp3', soundLoops: false, soundVolume: .25,
  clips: {
    idle: { row: 0, frameColumns: [0], ms: [1000], loop: true },
    walkLeft: { row: 1, ms: [180, 180, 180, 180], loop: true },
    walkRight: { row: 2, ms: [180, 180, 180, 180], loop: true },
    attack: { row: 3, ms: [60, 60, 60, 60] },
    hit: { row: 4, ms: [80, 80, 80, 100] },
    dead: { row: 5, ms: [120, 180, 200, 300] },
  },
}

/** The existing right-facing walk is shared by both combat views, at the same physical scale. */
const germanTrenchWalk = {
  ...germanTrenchArt, view: 'side', bounds: [75, 16, 165, 196],
  clips: { walk: germanTrenchArt.clips.walkRight },
}

const germanTrenchFront = {
  ...germanTrenchArt, bounds: [75, 16, 165, 196], sound: 'rifle.mp3', soundLoops: false,
  clips: {
    idle: { ...germanTrenchArt.clips.idle, loop: true },
    aim: { row: 3, frameColumns: [0], ms: [1000], loop: true },
    attack: { ...germanTrenchArt.clips.attack, loop: false, muzzle: { x: 120, y: 58, flash: .12 } },
    hit: germanTrenchArt.clips.hit,
    dead: germanTrenchArt.clips.dead,
  },
  parts: [germanTrenchWalk],
}

const germanTrenchSide = {
  uniform: germanTrenchArt.uniform, view: 'side',
  src: 'game-ready/vojnici/nemac-u-rovu-bocno.webp',
  width: 288, height: 224, gutter: 4, anchor: { x: 144, y: 208 },
  bounds: [99, 28, 189, 208], standingPixels: 180, stride: germanTrenchArt.stride,
  sound: 'rifle.mp3', soundVolume: .25,
  clips: {
    idle: { row: 0, ms: [700, 700, 700, 700], loop: true },
    aim: { row: 1, frameColumns: [0], ms: [1000], loop: true },
    attack: { row: 1, ms: [60, 60, 60, 60], muzzle: { x: 228, y: 66, flash: .3 } },
    hit: { row: 2, ms: [80, 80, 80, 100] },
    dead: { row: 3, ms: [120, 180, 200, 300] },
  },
  parts: [germanTrenchWalk],
}

/** One trench rifleman, the original frontal art and newly drawn side combat poses. */
export const germanTrenchViews = { front: germanTrenchFront, side: germanTrenchSide }
