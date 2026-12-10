import { texts } from '/scenes/texts.js'

const text = texts.rajlovac

/** The fighters the player can play, by the ids of their start buttons. */
export const fighterIds = ['partisan']

/** The task, the choice of controls where there is one, and a start button for each fighter. */
const startScreen = ({ container, button }, controlModeChoice) => /* html */`
  <div class="central-screen flex-column ${container}" id="start-screen">
    <p>${text.intro}</p>
    ${controlModeChoice ? /* html */`<fieldset class="mode-choice" aria-label="${controlModeChoice.legend}">
      <label><input type="radio" name="controlMode" value="mouse" ${controlModeChoice.default === 'mouse' ? 'checked' : ''}> ${controlModeChoice.mouse}</label>
      <label><input type="radio" name="controlMode" value="screen" ${controlModeChoice.default === 'screen' ? 'checked' : ''}> ${controlModeChoice.screen}</label>
    </fieldset>` : ''}
    ${fighterIds.map(id => /* html */`<button class="${button}" id="${id}" data-paid>${text.fighters[id]}</button>`).join('')}
  </div>
`

export default startScreen
