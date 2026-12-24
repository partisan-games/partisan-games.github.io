import { fighterBomber } from '/core/gameplay/bodies/aircraft/FighterBomber.js'
import { viewport } from '/core/io/canvas2d.js'
/** How many pixels a metre of the sky is drawn. */
const pxPerMeter = 14

/** The numbers of the vis game, its waves and its enemy kinds; each block keeps its own in its module. */
export const settings = {
  pxPerMeter,
  // px per second: the sea, the island and the base flow past the planes as they fly on
  scrollSpeed: fighterBomber.cruise * pxPerMeter,
  restTime: 4, // seconds the plane stands on an airfield on the way before it takes off
  engineVolume: .3, // of the game volume, a hum under the guns
  formationGap: 125, // px between planes in a formation, a little more than a fighter's width
  twoPlayers: { enemyHealth: 1.5 }, // two pilots have twice the guns, so each enemy plane takes more hits
  enemies: {
    fighter: {
      points: 100, speed: 190,
      fire: { interval: 5, spread: [0] }, // seconds between shots, angles of one shot
    },
    heavy: {
      points: 500, speed: 110,
      fire: { interval: 4, spread: [-.25, 0, .25] },
    },
    boss: {
      points: 5000, speed: 60,
      fire: { interval: 2.4, spread: [-.5, -.25, 0, .25, .5] },
    },
  },
}

/**
 * The sky the fight is in, in pixels, which every screen shows whole, in its middle: a wider or taller one shows more
 * sea round it, so the waves fly alike on each (owner, 2026-11-28); a browser window on a 1920 × 1080 screen shows it
 * at its natural size. `left` and `top` are where it is on what the screen shows. A phone plays it lying sideways only:
 * held upright it would show the sky some five times smaller (owner).
 */
export const arena = {
  width: 1920, height: 900,
  get left() {
    return (viewport.width - this.width) / 2
  },
  get top() {
    return (viewport.height - this.height) / 2
  },
}
