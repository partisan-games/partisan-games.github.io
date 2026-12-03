import { partisanMixed } from '/core/actor/uniforms.js'

export default {
  view: 'side', src: 'game-ready/vojnici/partizanka-drvar-1944/atlas.webp',
  width: 256, height: 224, gutter: 4,
  anchor: { x: 128, y: 196 }, bounds: [28, -4, 228, 196],
  standingPixels: 180, pixelsPerMetre: 100,
  uniform: {
    ...partisanMixed, name: 'Tamna bluza, ukršteni kaiševi i obloge listova',
    note: 'Drvar, 14. maj 1944. Svetlosmeđa kosa je izbor vlasnika; boje i odsečena obuća su rekonstrukcija. Automat tipa Sten Mk II je likovna rekonstrukcija: tačna oznaka oružja na fotografiji nije potvrđena. Ime i jedinica nisu poznati.',
    reference: { title: 'Partizanke — fotografija iz Drvara i ograničenja izvora', href: '/docs/references/ww2-yu/partizanke/README.md' },
  },
  stride: 1, sound: 'rifle.mp3', soundVolume: .25,
  clips: {
    idle: { row: 0, ms: [700, 700, 700, 700], loop: true },
    crouch: { row: 0, frameColumns: [4, 5, 6, 7], ms: [350, 350, 350, 350], loop: true },
    standUp: { row: 1, ms: [160, 140, 140, 160] },
    crouchHit: { row: 1, frameColumns: [4, 5, 6, 7], ms: [80, 80, 80, 80] },
    walk: { row: 2, ms: [100, 100, 100, 100, 100, 100, 100, 100], loop: true },
    run: { row: 3, ms: [80, 80, 80, 80, 80, 80, 80, 80], loop: true },
    crouchDead: { row: 4, ms: [100, 180, 200, 280] },
    dead: { row: 4, frameColumns: [4, 5, 6, 7], ms: [100, 180, 200, 280] },
    hit: { row: 5, ms: [80, 80, 80, 80] },
    attack: { row: 5, frameColumns: [4, 5, 6, 7], ms: [90, 70, 120, 120], muzzle: { x: 178, y: 49, flash: .4 } },
    crouchAttack: { row: 6, ms: [100, 100, 100, 100], muzzle: { x: 180, y: 96, flash: .4 } },
  },
}
