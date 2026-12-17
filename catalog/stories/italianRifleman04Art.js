import { murgeInfantry } from '/core/actor/soldiers/uniforms.js'
import { gunSounds } from '/core/actor/gunSounds.js'

const frame = {
  width: 288, height: 224, gutter: 4, anchor: { x: 144, y: 208 },
  bounds: [99, 28, 189, 208], standingPixels: 180, pixelsPerMetre: 100,
}
const movement = {
  ...frame, view: 'side', src: 'game-ready/vojnici/italijanski-strelac-04/motion-collar.webp',
  clips: {
    walk: { row: 0, ms: [125, 125, 125, 125, 125, 125, 125, 125], loop: true },
    run: { row: 1, ms: [85, 85, 85, 85, 85, 85, 85, 85], loop: true },
  },
}
const crouchSide = {
  ...frame, view: 'side', src: 'game-ready/vojnici/italijanski-strelac-04/crouchSide-opaque.webp',
  clips: {
    crouch: { row: 0, ms: [750, 750, 750, 750], loop: true },
    crouchAim: { row: 1, frameColumns: [0], ms: [1000], loop: true },
    crouchAttack: { row: 1, ms: [90, 70, 120, 120], muzzle: { x: 224, y: 116, flash: .3 } },
    crouchHit: { row: 2, ms: [80, 100, 100, 120] },
    crouchDead: { row: 3, ms: [120, 180, 220, 400] },
  },
}
const crouchFront = {
  ...frame, view: 'front', src: 'game-ready/vojnici/italijanski-strelac-04/crouchFront-opaque.webp',
  clips: {
    crouch: { row: 0, ms: [750, 750, 750, 750], loop: true },
    crouchAim: { row: 1, frameColumns: [0], ms: [1000], loop: true },
    crouchAttack: { row: 1, ms: [90, 70, 120, 120], muzzle: { x: 144, y: 132, flash: .12 } },
    crouchHit: { row: 2, ms: [80, 100, 100, 120] },
    crouchDead: { row: 3, ms: [120, 180, 220, 400] },
  },
}
const riseSide = {
  ...frame, view: 'side', src: 'game-ready/vojnici/italijanski-strelac-04/rise-opaque.webp',
  clips: { standUp: { row: 0, ms: [140, 140, 140, 180] } },
}
const riseFront = {
  ...riseSide, view: 'front', clips: { standUp: { row: 1, ms: [140, 140, 140, 180] } },
}
const side = {
  ...frame, view: 'side', src: 'game-ready/vojnici/italijanski-strelac-04/side-opaque.webp',
  uniform: {
    ...murgeInfantry, name: 'Sivozelena poljska uniforma M40',
    note: 'Kandidat sa oznakama Murge; nije univerzalna pripadnost starog lika svim igrama. Novi crtež i Carcano M91, postojeća kataloška simulacija Kar98k do Claude-ovog povezivanja.',
    reference: { title: 'Izvori italijanskog poljskog kompleta', href: '/docs/references/ww2-yu/italijanske-uniforme/README.md' },
  },
  firearm: 'carcanoM91', stride: 1, sound: gunSounds.rifle.shot, soundVolume: .25,
  clips: {
    idle: { row: 0, ms: [750, 750, 750, 750], loop: true },
    aim: { row: 1, frameColumns: [0], ms: [1000], loop: true },
    attack: { row: 1, ms: [90, 70, 120, 120], muzzle: { x: 224, y: 64, flash: .3 } },
    hit: { row: 2, ms: [80, 100, 100, 120] },
    dead: { row: 3, ms: [120, 180, 220, 400] },
  },
  parts: [movement, crouchSide, riseSide],
}
const front = {
  ...side, view: 'front', src: 'game-ready/vojnici/italijanski-strelac-04/front-opaque.webp',
  clips: {
    ...side.clips,
    attack: { row: 1, ms: [90, 70, 120, 120], muzzle: { x: 144, y: 72, flash: .12 } },
  },
  parts: [movement, crouchFront, riseFront],
}

export const italianRifleman04Views = { side, front }
