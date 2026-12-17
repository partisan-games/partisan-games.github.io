import { germanM36 } from './soldiers/uniforms.js'
import { gunSounds } from '/core/actor/gunSounds.js'

// Measurements of the art, kept by hand.
const advanceArt = {
  rifleman: {
    uniform: germanM36, firearm: 'kar98k',
    view: 'side',
    src: 'game-ready/vojnici/advance-rifleman.webp', width: 224, height: 192, gutter: 4,
    anchor: { x: 80, y: 176 }, standingPixels: 155, bounds: [41.25, 21, 118.75, 176], stride: .91,
    sound: gunSounds.rifle.shot, soundVolume: .25,
    clips: {
      idle: { row: 3, frameColumns: [10], ms: [1000], loop: true },
      walk: { row: 0, ms: [72, 72, 72, 72, 72, 72, 72, 72, 72, 72, 72, 72], loop: true },
      attack: { row: 2, ms: [34, 32, 34, 30], loop: false, muzzles: [[102, -121]], muzzle: { x: 182, y: 55 } },
      aimWalk: { row: 1, ms: [72, 72, 72, 72, 72, 72, 72, 72, 72, 72, 72, 72], loop: true },
      kneel: { row: 2, frameColumns: [4, 5, 6], ms: [60, 60, 55], loop: false },
      crouch: { row: 2, frameColumns: [7], ms: [1000], loop: true },
      crouchAttack: { row: 2, frameColumns: [8, 9, 10, 11], ms: [34, 32, 34, 30], loop: false, muzzles: [[92, -94]],
        muzzle: { x: 172, y: 82 } },
      crouchWalk: { row: 3, ms: [144, 144, 144, 144, 144, 144], loop: true },
      hit: { row: 3, frameColumns: [6, 7, 8, 9], ms: [80, 80, 80, 100] },
      dead: { row: 4, ms: [120, 160, 200, 300] },
    },
  },
  backpack: {
    uniform: germanM36, firearm: 'kar98k',
    view: 'side',
    src: 'game-ready/vojnici/advance-backpack.webp', width: 288, height: 212, gutter: 4,
    anchor: { x: 104, y: 196 }, standingPixels: 180, bounds: [59, 16, 149, 196], stride: .91,
    sound: gunSounds.rifle.shot, soundVolume: .25,
    clips: {
      idle: { row: 1, ms: [1000], loop: true },
      walk: { row: 0, ms: [72, 72, 72, 72, 72, 72, 72, 72, 72, 72, 72, 72], loop: true },
      attack: { row: 1, frameColumns: [4, 5, 6, 7], ms: [34, 32, 34, 30], loop: false,
        muzzles: [[101, -131], [97, -136], [61, -143], [99, -131]], muzzle: { x: 205, y: 65 } },
      hit: { row: 1, frameColumns: [8, 9, 10, 11], ms: [80, 80, 80, 100] },
      dead: { row: 2, ms: [120, 160, 200, 300] },
    },
  },
  officer: {
    uniform: germanM36, firearm: 'kar98k',
    view: 'side',
    src: 'game-ready/vojnici/advance-officer.webp', width: 288, height: 212, gutter: 4,
    anchor: { x: 104, y: 196 }, standingPixels: 179, bounds: [59.25, 17, 148.75, 196], stride: .91,
    sound: gunSounds.rifle.shot, soundVolume: .25,
    clips: {
      idle: { row: 1, frameColumns: [10], ms: [1000], loop: true },
      walk: { row: 0, ms: [72, 72, 72, 72, 72, 72, 72, 72, 72, 72, 72, 72], loop: true },
      special: { row: 1, ms: [100, 140, 400, 400, 160, 200], loop: false },
      hit: { row: 1, frameColumns: [6, 7, 8, 9], ms: [80, 80, 80, 100] },
      dead: { row: 2, ms: [120, 160, 200, 300] },
    },
  },
  gunner: {
    uniform: germanM36, firearm: 'mp40',
    view: 'side',
    src: 'game-ready/vojnici/advance-gunner.webp', width: 256, height: 212, gutter: 4,
    anchor: { x: 88, y: 196 }, standingPixels: 180, bounds: [43, 16, 133, 196], stride: .91,
    sound: gunSounds.burst.shot, soundVolume: .25, shotsPerSound: gunSounds.burst.reports,
    clips: {
      idle: { row: 1, ms: [1000], loop: true },
      walk: { row: 0, ms: [72, 72, 72, 72, 72, 72, 72, 72, 72, 72, 72, 72], loop: true },
      attack: { row: 1, frameColumns: [4, 5, 6, 7], ms: [34, 32, 34, 30], loop: false,
        muzzles: [[90, -133], [93, -140], [99, -147], [93, -133]], muzzle: { x: 178, y: 63 } },
      hit: { row: 1, frameColumns: [8, 9, 10, 11], ms: [80, 80, 80, 100] },
      dead: { row: 2, ms: [120, 160, 200, 300] },
    },
  },
  tank: {
    gutter: 4,
    src: 'game-ready/tenkovi/advance-tank.webp', width: 542, height: 282, anchor: { x: 200, y: 282 }, standingPixels: 182, crewAnchor: { x: 206, y: 120 },
    conditionSrc: 'game-ready/tenkovi/panzer-iii-damage.webp',
    clips: {
      idle: { row: 0, ms: [1000], loop: true },
      drive: { row: 1, ms: [95, 95, 95, 95, 95, 95], loop: true },
      attack: { row: 0, ms: [240], muzzles: [[201, -133]] },
    },
  },
  t34: {
    src: 'game-ready/tenkovi/t34-85-sprites.webp', width: 672, height: 240, gutter: 4,
    conditionSrc: 'game-ready/tenkovi/t34-85-damage.webp',
    anchor: { x: 265, y: 232 }, standingPixels: 216,
    clips: {
      idle: { row: 0, ms: [1000], loop: true },
      drive: { row: 1, ms: [95, 95, 95, 95, 95, 95], loop: true },
      attack: { row: 2, ms: [40, 70, 100, 130], muzzles: [[390, -161]], effectScale: 3 },
    },
  },
  commander: {
    view: 'side',
    src: 'game-ready/vojnici/advance-commander.webp', width: 104, height: 128, gutter: 4, anchor: { x: 34, y: 84 }, standingPixels: 76,
    clips: {
      idle: { row: 0, ms: [300, 135, 135, 245, 135, 135], loop: true },
      hit: { row: 1, ms: [65, 85] },
      dead: { row: 2, ms: [75, 90, 100, 120, 100] },
    },
  },
}

/** Pair combat views while keeping a single copy of the actor's original walk and stride. */
function combatViews(side, front) {
  const { walk, ...clips } = side.clips
  const parts = [{ ...side, clips: { walk } }]
  return { side: { ...side, clips, parts }, front: { ...front, parts } }
}

const gunnerFront = {
  uniform: advanceArt.gunner.uniform, firearm: advanceArt.gunner.firearm, view: 'front',
  src: 'game-ready/vojnici/advance-gunner-spreda.webp',
  width: 288, height: 224, gutter: 4, anchor: { x: 144, y: 208 },
  standingPixels: 180, bounds: [99, 28, 189, 208], stride: advanceArt.gunner.stride,
  sound: gunSounds.burst.shot, soundVolume: .25, shotsPerSound: gunSounds.burst.reports,
  clips: {
    idle: { row: 0, ms: [700, 700, 700, 700], loop: true },
    aim: { row: 1, frameColumns: [0], ms: [1000], loop: true },
    attack: { row: 1, ms: advanceArt.gunner.clips.attack.ms, muzzle: { x: 144, y: 77, flash: .12 } },
    hit: { row: 2, ms: [80, 80, 80, 100] },
    dead: { row: 3, ms: [120, 160, 200, 300] },
  },
}

export const advanceGunnerViews = combatViews(advanceArt.gunner, gunnerFront)

const backpackFront = {
  uniform: advanceArt.backpack.uniform, firearm: advanceArt.backpack.firearm, view: 'front',
  src: 'game-ready/vojnici/advance-backpack-spreda.webp',
  width: 288, height: 224, gutter: 4, anchor: { x: 144, y: 208 },
  standingPixels: 180, bounds: [99, 28, 189, 208], stride: advanceArt.backpack.stride,
  sound: gunSounds.rifle.shot, soundVolume: .25,
  clips: {
    idle: { row: 0, frameColumns: [0, 1, 1, 0], ms: [700, 700, 700, 700], loop: true },
    aim: { row: 1, frameColumns: [0], ms: [1000], loop: true },
    attack: { row: 1, ms: advanceArt.backpack.clips.attack.ms, muzzle: { x: 144, y: 69, flash: .12 } },
    hit: { row: 2, ms: [80, 80, 80, 100] },
    dead: { row: 3, ms: [120, 160, 200, 300] },
  },
}

export const advanceBackpackViews = combatViews(advanceArt.backpack, backpackFront)

const officerFront = {
  uniform: advanceArt.officer.uniform, firearm: advanceArt.officer.firearm, view: 'front',
  src: 'game-ready/vojnici/advance-officer-spreda.webp',
  width: 288, height: 224, gutter: 4, anchor: { x: 144, y: 208 },
  standingPixels: 179, bounds: [99.25, 29, 188.75, 208], stride: advanceArt.officer.stride,
  sound: advanceArt.officer.sound, soundVolume: advanceArt.officer.soundVolume,
  clips: {
    idle: { row: 0, frameColumns: [0, 3, 3, 0], ms: [700, 700, 700, 700], loop: true },
    special: { row: 1, ms: [100, 240, 700, 360], loop: false },
    hit: { row: 2, ms: [80, 80, 80, 100] },
    dead: { row: 3, ms: [120, 160, 200, 300] },
  },
}

function officerAttack(source, src, muzzle) {
  return { view: source.view, src, width: source.width, height: source.height, gutter: source.gutter,
    anchor: source.anchor, bounds: source.bounds, standingPixels: source.standingPixels,
    clips: {
      aim: { row: 0, frameColumns: [0], ms: [1000], loop: true },
      attack: { row: 0, ms: [34, 32, 34, 30], muzzle,
        muzzles: [[muzzle.x - source.anchor.x, muzzle.y - source.anchor.y]] },
    } }
}

const officerSideAttack = officerAttack(advanceArt.officer, 'game-ready/vojnici/advance-officer-attack.webp', { x: 187, y: 50 })
const officerFrontAttack = officerAttack(officerFront, 'game-ready/vojnici/advance-officer-attack-spreda.webp', { x: 144, y: 65, flash: .12 })
advanceArt.officer.parts = [officerSideAttack]
const officerViews = combatViews(advanceArt.officer, officerFront)
export const advanceOfficerViews = {
  side: { ...officerViews.side, parts: [...officerViews.side.parts, officerSideAttack] },
  front: { ...officerViews.front, parts: [...officerViews.front.parts, officerFrontAttack] },
}
export default advanceArt
