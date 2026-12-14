import { startScreen } from '/ui/UI.js'
import { texts } from '/scenes/texts.js'

const { fighter } = texts.rajlovac

/** The fighters the player may be, whose hands and weapon the first-person view shows. */
export const fighters = ['male', 'female']

/** The standard start window of the game, with the choice of the fighter, `chosen` checked. */
export default (classes, { chosen, ...options }) => startScreen(classes, { ...options, choices: /* html */`
  <fieldset class="mode-choice" aria-label="${fighter.legend}">
    ${fighters.map(id => /* html */`
      <label><input type="radio" name="fighter" value="${id}" ${id === chosen ? 'checked' : ''}> ${fighter[id]}</label>
    `).join('')}
  </fieldset>
` })
