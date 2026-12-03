import { partisanMixed } from '/core/actor/uniforms.js'

const frame = {
  view: 'side', width: 256, height: 224, gutter: 4,
  anchor: { x: 128, y: 196 }, bounds: [28, -4, 228, 196],
  standingPixels: 180, pixelsPerMetre: 100,
}

const standing = {
  ...frame, src: 'game-ready/vojnici/partizanka-03/standing.webp',
  clips: {
    idle: { row: 0, ms: [700, 700, 700, 700], loop: true },
    attack: { row: 1, ms: [90, 70, 120, 120], muzzle: { x: 215, y: 47, flash: .4 } },
  },
}

export default {
  ...frame, src: 'game-ready/vojnici/partizanka-03/primary.webp',
  uniform: {
    ...partisanMixed, name: 'Vojnička bluza, jahaće pantalone i titovka', period: '1943–1944.',
    note: 'Boje prate projektnu skicu; crno-bela fotografija potvrđuje kroj i opremu, ne boju ili jedinicu.',
    reference: { title: 'Partizanke — fotografije odeće i opreme', href: '/docs/references/ww2-yu/partizanke/README.md' },
  },
  firearm: 'mauserM24', stride: 1, sound: 'rifle.mp3', soundVolume: .25,
  parts: [standing],
  clips: {
    crouch: { row: 0, ms: [350, 350, 350, 350], loop: true },
    crouchAttack: { row: 0, frameColumns: [4, 5, 6, 7], ms: [100, 100, 100, 100], muzzle: { x: 205, y: 97, flash: .4 } },
    standUp: { row: 1, ms: [160, 140, 140, 160] },
    crouchHit: { row: 1, frameColumns: [4, 5, 6, 7], ms: [80, 80, 80, 80] },
    walk: { row: 2, ms: [100, 100, 100, 100, 100, 100, 100, 100], loop: true },
    crouchDead: { row: 3, ms: [100, 180, 200, 280] },
    dead: { row: 3, frameColumns: [4, 5, 6, 7], ms: [100, 180, 200, 280] },
    hit: { row: 4, ms: [80, 80, 80, 80] },
  },
}
