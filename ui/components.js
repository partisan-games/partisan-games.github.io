import { currentStyleClasses } from './styles.js'
import { icons } from '/core/io/icons.js'

/** The button that returns from a game or an error screen to the main menu. */
export const mainMenuButton = buttonClass => /* html */`<button class="${buttonClass}" id="menu"><span class="icon">${icons.menu}</span> Main menu</button>`

/** The health bar of every game, with the `share` (0 to 1) of the health left, in a corner of the screen by `place`. */
export const healthBar = (share, place = '') => {
  const classes = ['progress', place, currentStyleClasses().healthBar].filter(Boolean).join(' ')
  return `<progress class="${classes}" value="${share * 100}" max="100"></progress>`
}

/** The charge of a shot as the player holds fire, the `share` (0 to 1) of a full charge, under his health. */
export const powerBar = share => `<progress class="potisak" aria-label="Shot power" value="${share * 100}" max="100"></progress>`

/**
 * One player's status top right in every game: the `share` (0 to 1) of his health, and under it `below`, as the shot's
 * power or the bombs left; the top left keeps only the score (owner).
 */
export const playerStatus = (share, below = '') => `<div class="top-right">${healthBar(share)}${below}</div>`
