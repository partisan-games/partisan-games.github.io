/**
 * Smoke over the game while the start screen is read and the level still loads; it clears to show the level (owner).
 * Drawn in CSS, so it shows before anything loads; one element for the whole site, as the loading sign.
 */
/** Where each lump rises (% of the width), how large it is (vmax), how long it rises (s), how far into its rise it
 * starts, so the haze moves from the first moment (s), and how far it drifts aside (vw), turning a little that way. */
const puffs = [
  [6, 32, 10, -1, 8], [24, 26, 12, -6, -6], [42, 38, 9, -3, 10], [60, 30, 11, -8, -8], [78, 34, 10, -2, 6],
  [96, 28, 12.5, -9, -10], [15, 36, 13, -11, 5], [51, 24, 9.5, -5, -4], [69, 40, 13.5, -12, 9], [87, 26, 9, -6.5, -7],
  [33, 30, 11.5, -10, 6], [0, 42, 14, -4, 12]
]

export default class Haze {
  constructor() {
    this.element = document.createElement('div')
    this.element.className = 'page-haze'
    this.element.setAttribute('aria-hidden', 'true')
    for (const [x, size, time, delay, sway] of puffs) {
      const puff = document.createElement('div')
      puff.className = 'haze-puff'
      puff.style.cssText = `--x: ${x}%; --size: ${size}vmax; --time: ${time}s; --delay: ${delay}s; --sway: ${sway}vw; --turn: ${sway * 3}deg`
      this.element.appendChild(puff)
    }
    this.element.addEventListener('transitionend', () => {
      if (this.element.dataset.state === 'clearing') this.hide()
    })
    document.body.appendChild(this.element)
    this.hide()
  }

  show() {
    this.element.dataset.state = 'on'
  }

  /** Lets the smoke drift apart; it is gone once it has faded. */
  clear() {
    if (this.element.dataset.state === 'on') this.element.dataset.state = 'clearing'
  }

  hide() {
    this.element.dataset.state = 'off'
  }

  get visible() {
    return this.element.dataset.state === 'on'
  }
}
