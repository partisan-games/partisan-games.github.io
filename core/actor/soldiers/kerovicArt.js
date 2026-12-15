import { chetnikMixed } from '../uniforms.js'
import { gunSounds } from '/core/actor/gunSounds.js'

const uniform = {
  ...chetnikMixed, name: 'Go torzo, kožni remen i vojničke pantalone',
  unit: 'Majevički četnici', period: 'Lopare, juli 1944.',
  note: 'Radivoje Kerović prema fotografiji. Boje, donji deo odeće i pištolj su rekonstrukcija.',
}

/** Both combat views use the same physical height and separate drawn walking and running cycles. */
function art(view, muzzle) {
  return {
    uniform, view, firearm: 'luger', src: `game-ready/vojnici/kerovic-${view}.webp`,
    width: 288, height: 224, gutter: 4, anchor: { x: 144, y: 208 }, bounds: [99, 28, 189, 208],
    standingPixels: 180, stride: .95, sound: gunSounds.rifle.shot, soundVolume: .25,
    clips: {
      idle: { row: 0, frameColumns: [0], ms: [1000], loop: true },
      walk: { row: 1, ms: [180, 180, 180, 180], loop: true },
      run: { row: 2, ms: [100, 100, 100, 100], loop: true, stride: 1.6 },
      aim: { row: 3, frameColumns: [0], ms: [1000], loop: true },
      attack: { row: 3, ms: [70, 70, 90, 130], muzzle },
      hit: { row: 4, ms: [80, 90, 100, 130] },
      dead: { row: 5, ms: [120, 160, 200, 400] },
    },
  }
}

export const kerovicViews = { side: art('side', { x: 210, y: 63 }), front: art('front', { x: 134, y: 68, flash: .12 }) }

const shirtUniform = {
  ...uniform, name: 'Svetla košulja zavrnutih rukava, tamna šubara i vojničke pantalone',
  period: undefined,
  note: 'Prema fotografiji koju je dostavio vlasnik, sa velikim puškomitraljezom porodice ZB. Boje i sitni detalji oznake su rekonstrukcija; simulacija koristi postojeće podatke ZB vz.26.',
}

function clothed(view, muzzle) {
  const original = art(view, muzzle)
  return { ...original, width: 320, uniform: shirtUniform, firearm: 'zb26', sound: gunSounds.burst.shot, shotsPerSound: gunSounds.burst.reports,
    src: `game-ready/vojnici/kerovic-uniform-mg-${view}.webp`,
    clips: { ...original.clips,
      attack: { row: 3, frameColumns: [0, 1, 2, 3], ms: [30, 30, 30, 30], loop: true, muzzle },
    },
  }
}

export const kerovicUniformViews = {
  side: clothed('side', { x: 291, y: 74 }), front: clothed('front', { x: 144, y: 83, flash: .12 }),
}
