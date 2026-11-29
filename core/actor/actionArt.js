import spriteArt from './spriteArt.js'

/** The existing Italian rifleman's rise and eight steps, registered to his combat atlas. */
export const italianMovement = {
  view: 'side', src: 'game-ready/vojnici/italijanski-strelac-hod.webp',
  width: 440, height: 400, gutter: 4, anchor: { x: 220, y: 340 }, stride: 1,
  clips: {
    standUp: { row: 0, ms: [150, 150, 150, 150] },
    walk: { row: 1, ms: [125, 125, 125, 125, 125, 125, 125, 125], loop: true },
  },
}

/** One registered sheet for the approved partisan and all his supplementary actions. */
export const partisanMovement = {
  view: 'side',
  src: 'game-ready/vojnici/partizanski-strelac-standard.webp',
  width: 256, height: 224, gutter: 4, anchor: { x: 128, y: 196 },
  standingPixels: 180, referenceSize: [200, 200], stride: 1,
  clips: {
    idle: { row: 0, ms: [350, 350, 350, 350], loop: true },
    attack: { row: 0, frameColumns: [4, 5, 6, 7], ms: [100, 100, 100, 100] },
    standUp: { row: 1, ms: [160, 140, 140, 160] },
    hit: { row: 1, frameColumns: [4, 5, 6, 7], ms: [80, 80, 80, 80] },
    walk: { row: 2, ms: Array(8).fill(100), loop: true },
    dead: { row: 3, ms: [100, 180, 200, 280] },
    deadStanding: { row: 3, frameColumns: [4, 5, 6, 7], ms: [100, 180, 200, 280] },
    hitStanding: { row: 4, ms: [80, 80, 80, 80] },
  },
}

const crewReactions = (src, referenceSize, referenceBounds, bounds) => ({
  view: 'side',
  src, width: 512, height: 336, gutter: 4,
  referenceSize, referenceBounds, bounds,
  anchor: {
    x: (bounds[0] + bounds[2]) / 2 + referenceSize[0] / 2 - (referenceBounds[0] + referenceBounds[2]) / 2,
    y: bounds[3] + referenceSize[1] * .965 - referenceBounds[3],
  },
  clips: {
    hit: { row: 0, ms: [80, 80, 80, 80] },
    dead: { row: 1, ms: [100, 160, 220, 360] },
  },
})
export const partisanCrewDeath = crewReactions('game-ready/artiljerija/partizanska-posada-reakcije.webp',
  [315.75, 311.5], [45, 15, 268, 295], [149, 32, 362, 312])
export const italianCrewDeath = crewReactions('game-ready/artiljerija/italijanska-posada-reakcije.webp',
  [313.5, 313.5], [47, 16, 253, 303], [153, 25, 358, 312])

const { rifleman } = spriteArt
export const riflemanReload = {
  view: rifleman.view,
  src: rifleman.src, ...rifleman.frame, anchor: rifleman.anchor, gutter: rifleman.gutter,
  clips: { reload: { row: 3, ms: [160, 160, 180, 220, 220, 220, 220, 220] } },
}

export const hummelAttack = {
  gutter: 4,
  muzzle: { x: 335, y: 56 },
  src: 'game-ready/tenkovi/hummel-fire-sprites.webp',
  width: 384, height: 176, anchor: { x: 192, y: 156 },
  clips: { attack: { ms: [40, 60, 100, 140, 180, 280] } },
}

export const bp42Attack = {
  src: 'game-ready/vozovi/bp42-fire-sprites.webp',
  width: 704, height: 256, anchor: { x: 352, y: 232 },
  clips: { attack: { ms: [60, 80, 100, 140, 180, 240] } },
  effect: {
    src: 'game-ready/efekti/plamen-pucnja-sprites.webp',
    width: 48, height: 48, anchor: { x: 12, y: 24 }, scale: 1.25,
    clips: { fire: { ms: [40, 60, 100, 140] } },
    muzzleX: [75, 81, 80, 78, 76, 75], smokeStep: { x: -5, y: -4 },
  },
}
