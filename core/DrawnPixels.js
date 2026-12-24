import { FPS } from './constants.js'

/** Below this many frames a second, over so many seconds of play, a device does not keep up. */
const pace = { least: FPS * .9, over: 3 }
/** A frame longer than this many seconds is a pause of the page, as a tab left, and tells nothing of the device. */
const pause = .25
/** The screen pixels to one of the page's that a device which does not keep up falls to, one after another. */
const steps = [1.5, 1.25, 1]

/**
 * How many screen pixels a 3D game draws for one of the page's, its `ratio`: as many as it began with while the device
 * keeps up, fewer where it does not, so that a slow phone shows a softer picture rather than a jerky one (owner).
 */
export default class DrawnPixels {
  constructor(ratio) {
    this.ratio = ratio
    this.#begin()
  }

  #begin() {
    this.time = this.frames = 0
  }

  /** Counts a frame of play that took `dt` seconds; true when the ratio has fallen after it. */
  frame(dt) {
    if (dt <= 0 || dt > pause) return false
    this.time += dt
    this.frames++
    if (this.time < pace.over) return false
    const slow = this.frames / this.time < pace.least
    this.#begin()
    const lower = steps.find(step => step < this.ratio)
    if (!slow || !lower) return false
    this.ratio = lower
    return true
  }
}
