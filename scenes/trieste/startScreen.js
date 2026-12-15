import { assets, hasMouse } from '/config.js'
import { texts } from '/scenes/texts.js'

/** What the player leads the column with; the id of each picture is the choice `prepare` gets. */
export const vehicles = { tank: 'Tank', plane: 'Plane' }

/**
 * The orders, the number of players where there is a keyboard for two, and the choice of the tank or the plane by its
 * picture; with two players the first takes the chosen one and the second the other.
 */
const startScreen = ({ container }) => /* html */`
  <div class="central-screen flex-column ${container}" id="start-screen">
    <p>${texts.trieste.intro}</p>
    ${hasMouse ? /* html */`<fieldset class="mode-choice">
      <label><input type="radio" name="players" value="1" checked> 1 player</label>
      <label><input type="radio" name="players" value="2"> 2 players</label>
    </fieldset>` : ''}
    <h2 id="vehicle-title">${texts.trieste.chooseVehicle}</h2>
    <div class="game-screen-select aircraft-select">
      ${Object.entries(vehicles).map(([id, name]) => /* html */`
        <label data-paid>
          <input type="image" id="${id}" src="${assets.images}scenes/to-trieste/${id}.webp${id === 'tank' ? '?v=t34-85' : ''}" alt="${name}">
          <span>${name}</span>
        </label>
      `).join('')}
    </div>
  </div>
`

export default startScreen
