import { partisanMixed } from '../uniforms.js'
import { gunSounds } from '/core/actor/gunSounds.js'

/**
 * The frame of each atlas of the partisan women seen from the side, drawn at 100 px a metre with the standard clips of
 * a soldier of that view, which a game or the catalogue shows with SideSoldierSprite.
 */
const frame = {
  view: 'side', width: 256, height: 224, gutter: 4,
  anchor: { x: 128, y: 196 }, bounds: [28, -4, 228, 196],
  standingPixels: 180, pixelsPerMetre: 100,
}

const riflemanStanding = {
  ...frame, src: 'game-ready/vojnici/partizanka-03/standing.webp',
  clips: {
    idle: { row: 0, ms: [700, 700, 700, 700], loop: true },
    attack: { row: 1, ms: [90, 70, 120, 120], muzzle: { x: 215, y: 47, flash: .4 } },
  },
}

const capeStanding = {
  ...frame, src: 'game-ready/vojnici/partizanka-ogrtac/standing.webp',
  clips: {
    idle: { row: 0, ms: [700, 700, 700, 700], loop: true },
    attack: { row: 1, ms: [90, 70, 120, 120], muzzle: { x: 189, y: 56, flash: .4 } },
  },
}

/** With her rifle, in an army blouse, riding breeches and a Titovka, 1943–1944. */
export const partisanWomanRifle = {
  ...frame, src: 'game-ready/vojnici/partizanka-03/primary.webp',
  uniform: {
    ...partisanMixed, name: 'Vojnička bluza, jahaće pantalone i titovka', period: '1943–1944.',
    note: 'Boje prate projektnu skicu; crno-bela fotografija potvrđuje kroj i opremu, ne boju ili jedinicu.',
    reference: { title: 'Partizanke — fotografije odeće i opreme', href: '/docs/references/ww2-yu/partizanke/README.md' },
  },
  firearm: 'mauserM24', stride: 1, sound: gunSounds.rifle.shot, soundVolume: .25,
  parts: [riflemanStanding],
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

/** With her submachine gun, under a camouflage cape. */
export const partisanWomanCape = {
  ...frame, src: 'game-ready/vojnici/partizanka-ogrtac/primary.webp',
  uniform: {
    ...partisanMixed, name: 'Tamnozelena bluza i maskirni ogrtač',
    note: 'Odeća i boje prate figuru 3 desno na ilustraciji; tačan model automata, čin, jedinica i godina nisu potvrđeni.',
    reference: { title: 'Partizanske uniforme — ilustracija i ograničenja izvora', href: '/docs/references/ww2-yu/partizanske-uniforme/README.md' },
  },
  stride: 1, sound: gunSounds.rifle.shot, soundVolume: .25,
  parts: [capeStanding],
  clips: {
    crouch: { row: 0, ms: [350, 350, 350, 350], loop: true },
    crouchAttack: { row: 0, frameColumns: [4, 5, 6, 7], ms: [100, 100, 100, 100], muzzle: { x: 205, y: 109, flash: .4 } },
    standUp: { row: 1, ms: [160, 140, 140, 160] },
    crouchHit: { row: 1, frameColumns: [4, 5, 6, 7], ms: [80, 80, 80, 80] },
    walk: { row: 2, ms: [100, 100, 100, 100, 100, 100, 100, 100], loop: true },
    crouchDead: { row: 3, ms: [100, 180, 200, 280] },
    dead: { row: 3, frameColumns: [4, 5, 6, 7], ms: [100, 180, 200, 280] },
    hit: { row: 4, ms: [80, 80, 80, 80] },
  },
}

/** From the photograph of Drvar, 1944, with her submachine gun; she walks, and runs a longer stride. */
export const partisanWomanDrvar = {
  view: 'side', src: 'game-ready/vojnici/partizanka-drvar-1944/atlas.webp',
  width: 256, height: 224, gutter: 4,
  anchor: { x: 128, y: 196 }, bounds: [28, -4, 228, 196],
  standingPixels: 180, pixelsPerMetre: 100,
  uniform: {
    ...partisanMixed, name: 'Tamna bluza, ukršteni kaiševi i obloge listova',
    note: 'Drvar, 14. maj 1944. Svetlosmeđa kosa je izbor vlasnika; boje i odsečena obuća su rekonstrukcija. Automat tipa Sten Mk II je likovna rekonstrukcija: tačna oznaka oružja na fotografiji nije potvrđena. Ime i jedinica nisu poznati.',
    reference: { title: 'Partizanke — fotografija iz Drvara i ograničenja izvora', href: '/docs/references/ww2-yu/partizanke/README.md' },
  },
  // her Sten fires bursts, one sound for every five shots, as a machine gun's
  stride: 1, sound: gunSounds.burst.shot, soundVolume: .25, shotsPerSound: gunSounds.burst.reports,
  clips: {
    idle: { row: 0, ms: [700, 700, 700, 700], loop: true },
    crouch: { row: 0, frameColumns: [4, 5, 6, 7], ms: [350, 350, 350, 350], loop: true },
    standUp: { row: 1, ms: [160, 140, 140, 160] },
    crouchHit: { row: 1, frameColumns: [4, 5, 6, 7], ms: [80, 80, 80, 80] },
    walk: { row: 2, ms: [100, 100, 100, 100, 100, 100, 100, 100], loop: true },
    run: { row: 3, ms: [80, 80, 80, 80, 80, 80, 80, 80], loop: true, stride: 2.8 },
    crouchDead: { row: 4, ms: [100, 180, 200, 280] },
    dead: { row: 4, frameColumns: [4, 5, 6, 7], ms: [100, 180, 200, 280] },
    hit: { row: 5, ms: [80, 80, 80, 80] },
    attack: { row: 5, frameColumns: [4, 5, 6, 7], ms: [90, 70, 120, 120], muzzle: { x: 178, y: 49, flash: .4 } },
    crouchAttack: { row: 6, ms: [100, 100, 100, 100], muzzle: { x: 180, y: 96, flash: .4 } },
  },
}
