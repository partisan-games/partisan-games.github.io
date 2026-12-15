import { partisanMixed } from '../uniforms.js'
import { gunSounds } from '/core/actor/gunSounds.js'

/** Preserved courier poses and measurements, independent of the German replacement. */
export default {
  uniform: partisanMixed, firearm: 'mauserM24',
  view: 'side', src: 'game-ready/vojnici/partizanski-kurir-sprites.webp', width: 288, height: 256, gutter: 4,
  anchor: { x: 150, y: 244 }, bounds: [50, 70, 250, 244], stride: .776, sound: gunSounds.rifle.shot,
  clips: {
    aim: { row: 0, ms: [350, 350, 350, 350], loop: true },
    attack: { row: 1, ms: [80, 80, 80, 80], muzzle: { x: 247, y: 141, angle: 0 } },
    dead: { row: 2, ms: [160, 160, 160, 160] },
    idle: { row: 3, ms: [650, 650, 650, 650], loop: true },
    walk: { row: 4, ms: [200, 200, 200, 200], loop: true },
    raisedAttack: { row: 5, ms: [80, 80, 80, 80], muzzle: { x: 222, y: 62, angle: -Math.PI / 4 } },
    hit: { row: 6, ms: [80, 80, 80, 80] },
  },
}
