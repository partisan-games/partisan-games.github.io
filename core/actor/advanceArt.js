// Measurements of the art, kept by hand.
export default {
  rifleman: {
    view: 'side',
    src: 'game-ready/vojnici/advance-rifleman.webp', width: 224, height: 192, gutter: 4,
    anchor: { x: 80, y: 176 }, standingPixels: 155,
    clips: {
      idle: { row: 3, frameColumns: [10], ms: [1000], loop: true },
      walk: { row: 0, ms: [72, 72, 72, 72, 72, 72, 72, 72, 72, 72, 72, 72], loop: true },
      attack: { row: 2, ms: [34, 32, 34, 30], loop: false, muzzles: [[102, -121]] },
      aimWalk: { row: 1, ms: [72, 72, 72, 72, 72, 72, 72, 72, 72, 72, 72, 72], loop: true },
      kneel: { row: 2, frameColumns: [4, 5, 6], ms: [60, 60, 55], loop: false },
      crouch: { row: 2, frameColumns: [7], ms: [1000], loop: true },
      crouchAttack: { row: 2, frameColumns: [8, 9, 10, 11], ms: [34, 32, 34, 30], loop: false, muzzles: [[92, -94]] },
      crouchWalk: { row: 3, ms: [144, 144, 144, 144, 144, 144], loop: true },
      hit: { row: 3, frameColumns: [6, 7, 8, 9], ms: [80, 80, 80, 100] },
      dead: { row: 4, ms: [120, 160, 200, 300] },
    },
  },
  backpack: {
    view: 'side',
    src: 'game-ready/vojnici/advance-backpack.webp', width: 288, height: 212, gutter: 4,
    anchor: { x: 104, y: 196 }, standingPixels: 180,
    clips: {
      idle: { row: 1, ms: [1000], loop: true },
      walk: { row: 0, ms: [72, 72, 72, 72, 72, 72, 72, 72, 72, 72, 72, 72], loop: true },
      attack: { row: 1, frameColumns: [4, 5, 6, 7], ms: [34, 32, 34, 30], loop: false,
        muzzles: [[101, -131], [97, -136], [61, -143], [99, -131]] },
      hit: { row: 1, frameColumns: [8, 9, 10, 11], ms: [80, 80, 80, 100] },
      dead: { row: 2, ms: [120, 160, 200, 300] },
    },
  },
  officer: {
    view: 'side',
    src: 'game-ready/vojnici/advance-officer.webp', width: 288, height: 212, gutter: 4,
    anchor: { x: 104, y: 196 }, standingPixels: 179,
    clips: {
      idle: { row: 1, frameColumns: [10], ms: [1000], loop: true },
      walk: { row: 0, ms: [72, 72, 72, 72, 72, 72, 72, 72, 72, 72, 72, 72], loop: true },
      signal: { row: 1, ms: [100, 140, 400, 400, 160, 200], loop: false },
      hit: { row: 1, frameColumns: [6, 7, 8, 9], ms: [80, 80, 80, 100] },
      dead: { row: 2, ms: [120, 160, 200, 300] },
    },
  },
  gunner: {
    view: 'side',
    src: 'game-ready/vojnici/advance-gunner.webp', width: 256, height: 212, gutter: 4,
    anchor: { x: 88, y: 196 }, standingPixels: 180,
    clips: {
      idle: { row: 1, ms: [1000], loop: true },
      walk: { row: 0, ms: [72, 72, 72, 72, 72, 72, 72, 72, 72, 72, 72, 72], loop: true },
      attack: { row: 1, frameColumns: [4, 5, 6, 7], ms: [34, 32, 34, 30], loop: false,
        muzzles: [[90, -133], [93, -140], [99, -147], [93, -133]] },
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
