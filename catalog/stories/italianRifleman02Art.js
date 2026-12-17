import { italianField } from '/core/actor/soldiers/uniforms.js'
import { gunSounds } from '/core/actor/gunSounds.js'

const frame = {
  width: 288, height: 224, gutter: 4, anchor: { x: 144, y: 208 },
  bounds: [99, 28, 189, 208], standingPixels: 180, pixelsPerMetre: 100,
}
const movement = {
  ...frame, view: 'side', src: 'game-ready/vojnici/italijanski-strelac-02/motion.webp',
  clips: {
    walk: { row: 0, ms: [125, 125, 125, 125, 125, 125, 125, 125], loop: true },
    run: { row: 1, ms: [85, 85, 85, 85, 85, 85, 85, 85], loop: true },
  },
}
const crouchSide = {
  ...frame, view: 'side', src: 'game-ready/vojnici/italijanski-strelac-02/crouch.webp',
  clips: {
    crouch: { row: 0, ms: [700, 700, 700, 700], loop: true },
    crouchAttack: { row: 1, ms: [90, 70, 120, 120], muzzle: { x: 237, y: 96, flash: .3 } },
  },
}
const crouchFront = {
  ...frame, view: 'front', src: crouchSide.src,
  clips: {
    crouch: { row: 2, ms: [700, 700, 700, 700], loop: true },
    crouchAttack: { row: 3, ms: [90, 70, 120, 120], muzzle: { x: 144, y: 107, flash: .12 } },
  },
}
const crouchHitSide = {
  ...frame, view: 'side', src: 'game-ready/vojnici/italijanski-strelac-02/crouchReactions.webp',
  clips: {
    crouchHit: { row: 0, ms: [80, 100, 100, 120] },
    crouchDead: { row: 1, ms: [120, 180, 220, 400] },
  },
}
const crouchHitFront = {
  ...frame, view: 'front', src: crouchHitSide.src,
  clips: {
    crouchHit: { row: 2, frameColumns: [0, 1, 2, 0], ms: [80, 100, 100, 120] },
    crouchDead: { row: 3, ms: [120, 180, 220, 400] },
  },
}
const riseSide = {
  ...frame, view: 'side', src: 'game-ready/vojnici/italijanski-strelac-02/rise.webp',
  clips: { standUp: { row: 0, ms: [140, 140, 140, 180] } },
}
const riseFront = { ...riseSide, view: 'front', clips: { standUp: { row: 1, ms: [140, 140, 140, 180] } } }
const side = {
  ...frame, uniform: {
    ...italianField, period: '1941–1943.',
    note: 'Kandidat; tačna jedinica i pukovske mostrine nisu utvrđeni. Nije povezan sa igrom.',
    reference: { title: 'Intelligence Bulletin, decembar 1942, str. 59–63', href: 'https://www.bulletpicker.com/pdf/Intelligence-Bulletin-Vol-1-No-04.pdf' },
  },
  view: 'side', src: 'game-ready/vojnici/italijanski-strelac-02/side.webp', firearm: 'carcanoM91',
  stride: 1, sound: gunSounds.rifle.shot, soundVolume: .25,
  clips: {
    idle: { row: 0, ms: [700, 700, 700, 700], loop: true },
    attack: { row: 1, ms: [90, 70, 120, 120], muzzle: { x: 243, y: 75, flash: .3 } },
    hit: { row: 2, ms: [80, 100, 100, 120] },
    dead: { row: 3, ms: [120, 180, 220, 400] },
  },
  parts: [movement, crouchSide, crouchHitSide, riseSide],
}
const front = {
  ...side, view: 'front', src: 'game-ready/vojnici/italijanski-strelac-02/front.webp',
  clips: {
    ...side.clips,
    attack: { row: 1, ms: [90, 70, 120, 120], muzzle: { x: 145, y: 85, flash: .12 } },
  },
  parts: [movement, crouchFront, crouchHitFront, riseFront],
}

export const italianRifleman02Views = { side, front }
