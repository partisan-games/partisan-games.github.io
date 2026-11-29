// Cell measurements are reproduced by scripts/prepare-cetnik-art.py.
const width = 232
const height = 164
const gutter = 4
const anchor = { x: 112, y: 154 }
const standingPixels = 144

function sheet(src, muzzle, stride, attack, hit = false, motion = 'walk') {
  return { view: 'side', src, width, height, gutter, anchor, standingPixels, muzzle, clips: {
    idle: { row: 0, ms: [320, 280, 320, 280], loop: true },
    [motion]: { row: 1, ms: [stride, stride, stride, stride], loop: true },
    attack: { row: 2, ...attack },
    dead: { row: 3, ms: [100, 140, 160, 200] },
    ...(hit ? { hit: { row: 4, ms: [80, 90, 100, 130] } } : {}),
  } }
}

// The five reports in rafal.mp3 start about 110 ms apart.
const roundsPerRecording = 5
const recordings = 3
const burst = Array.from({ length: roundsPerRecording * recordings }, () => [1, 2]).flat()
const gunnerAttack = {
  frameColumns: [0, ...burst, 3],
  ms: [140, ...burst.map(() => 55), 160],
  soundFrames: Array.from({ length: recordings }, (_, index) => 1 + index * roundsPerRecording * 2),
}

export const sheets = {
  strelac: sheet('game-ready/vojnici/cetnik-strelac-bocno.webp', [178, 44], 135, { ms: [130, 70, 120, 140] }, true),
  jurisnik: sheet('game-ready/vojnici/cetnik-jurisnik.webp', [199, 48], 95, { ms: [110, 65, 100, 140] }, true, 'run'),
  mitraljezac: sheet('game-ready/vojnici/cetnik-mitraljezac.webp', [212, 40], 160, gunnerAttack, true),
  mitraljezacFront: {
    view: 'front', src: 'game-ready/vojnici/cetnik-mitraljezac-spreda.webp',
    width: 224, height: 212, gutter: 4, anchor: { x: 112, y: 196 }, standingPixels: 180,
    muzzle: [114, 64],
    clips: {
      idle: { row: 0, ms: [700, 700, 700, 700], loop: true },
      run: { row: 1, ms: [100, 100, 100, 100], loop: true },
      attack: { row: 2, ...gunnerAttack },
      hit: { row: 3, ms: [80, 90, 100, 130] },
      dead: { row: 4, ms: [100, 140, 200, 320] },
    },
  },
  jurisnikFront: {
    view: 'front', src: 'game-ready/vojnici/cetnik-jurisnik-spreda.webp',
    width: 224, height: 212, gutter: 4, anchor: { x: 112, y: 196 }, standingPixels: 180,
    muzzle: [111, 65],
    clips: {
      idle: { row: 0, ms: [700, 700, 700, 700], loop: true },
      walk: { row: 1, ms: [150, 150, 150, 150], loop: true },
      attack: { row: 2, ms: [100, 70, 100, 130] },
      hit: { row: 3, ms: [80, 90, 100, 130] },
      dead: { row: 4, ms: [100, 140, 200, 320] },
    },
  },
}

/** One identity, two separately drawn views; the side atlas keeps its existing consumers. */
export const jurisnikViews = { side: sheets.jurisnik, front: sheets.jurisnikFront }

/** Walking and running are different motions, shared by both combat views. */
export const jurisnikMovement = {
  walk: { art: sheets.jurisnikFront, clip: 'walk' },
  run: { art: sheets.jurisnik, clip: 'run' },
}

export const mitraljezacViews = { side: sheets.mitraljezac, front: sheets.mitraljezacFront }
export const mitraljezacMovement = {
  move: { art: sheets.mitraljezac, clip: 'walk' },
  run: { art: sheets.mitraljezacFront, clip: 'run' },
}
