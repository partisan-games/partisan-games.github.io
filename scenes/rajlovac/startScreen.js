import { pictureChoiceScreen } from '/ui/UI.js'
import { assets } from '/config.js'
import { texts } from '/scenes/texts.js'

const { fighter, weapon } = texts.rajlovac

/** The fighters the player may be, whose hands and weapon the first-person view shows. */
export const fighters = ['male', 'female']

/** The guns the player may carry, a submachine gun or the rifle he had before it, each its firearm's picture (owner). */
export const weapons = { mp40: 'mp40', rifle: 'mauserM24' }

/** The start window of the game: the choice of the fighter, then the guns, whose picture, chosen, starts it. */
export default (classes, { chosen, ...options }) => pictureChoiceScreen(classes, { ...options, title: weapon.legend,
  layout: 'tank-select',
  options: /* html */`
    <fieldset class="mode-choice" aria-label="${fighter.legend}">
      ${fighters.map(id => /* html */`
        <label><input type="radio" name="fighter" value="${id}" ${id === chosen ? 'checked' : ''}> ${fighter[id]}</label>
      `).join('')}
    </fieldset>
  `,
  choices: Object.entries(weapons).map(([id, firearm]) => ({
    id, name: weapon[id], image: `${assets.images}scenes/drvar/${firearm}.webp`,
  })),
})
