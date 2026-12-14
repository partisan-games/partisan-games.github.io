import { assets } from '/config.js'
import { texts } from '/scenes/texts.js'

const text = texts.kraljevo

/** The tanks to choose from, by the kinds of the tank and the ids of their pictures; the other goes in beside it. */
export const tankChoices = Object.keys(text.tanks)

/** The tank to drive, a picture of each made by [choice-picture](../../scripts/choice-picture.py), as Ratweek's bombers. */
const startScreen = ({ container }) => {
  const options = tankChoices.map(id => /* html */`
    <label data-paid>
      <input type="image" id="${id}" src="${assets.images}scenes/kraljevo/${id}.webp" alt="Drive ${text.tanks[id]}">
      <span>${text.tanks[id]}</span>
    </label>
  `).join('')

  return /* html */`
    <div class="central-screen flex-column kraljevo-start ${container}" id="start-screen">
        <p>${text.intro}</p>
        <h2>${text.chooseTank}</h2>
        <div class="game-screen-select aircraft-select tank-select">
            ${options}
        </div>
    </div>
  `
}

export default startScreen
