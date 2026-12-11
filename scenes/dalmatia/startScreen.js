import { assets } from '/config.js'
import { texts } from '/scenes/texts.js'

const text = texts.dalmatia

/** The vehicles to choose from, by the ids of their pictures. */
export const vehicleChoices = Object.keys(text.vehicles)

/** The vehicle to drive, a picture of each made by [choice-picture](../../scripts/choice-picture.py), as Ratweek's bombers. */
const startScreen = ({ container }) => {
  const options = vehicleChoices.map(id => /* html */`
    <label data-paid>
      <input type="image" id="${id}" src="${assets.images}scenes/dalmatia/${id}.webp" alt="Drive ${text.vehicles[id]}">
      <span>${text.vehicles[id]}</span>
    </label>
  `).join('')

  return /* html */`
    <div class="central-screen flex-column raised-report ${container}" id="start-screen">
        <h2>${text.chooseVehicle}</h2>
        <div class="game-screen-select aircraft-select filled-two-by-two-select">
            ${options}
        </div>
    </div>
  `
}

export default startScreen
