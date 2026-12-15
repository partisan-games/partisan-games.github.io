import { fighterBomberPlane } from '/core/actor/aircraft/fighterBomberPlanes.js'
import { assets, hasMouse } from '/config.js'
import { texts } from '/scenes/texts.js'

const text = texts.vis

/** The aircraft the players may fly to Vis. */
export const planes = ['spitfire', 'hurricane', 'breguet', 'yak'].map(fighterBomberPlane)

/**
 * The flight to Vis: each pilot chooses his aircraft in turn. Where there is a keyboard, one player is checked and two
 * may be; a phone has no keyboard for two.
 */
const startScreen = ({ container }) => /* html */`
  <div class="central-screen flex-column ${container}" id="start-screen">
    <p>${text.intro}</p>
    ${hasMouse ? /* html */`<fieldset class="mode-choice">
      <label><input type="radio" name="players" value="1" checked> 1 player</label>
      <label><input type="radio" name="players" value="2"> 2 players</label>
    </fieldset>` : ''}
    <h2 id="aircraft-title">${text.chooseAircraft}</h2>
    <div class="game-screen-select aircraft-select filled-two-by-two-select">
      ${planes.map(plane => /* html */`
        <label data-paid>
          <input type="image" data-aircraft="${plane.id}" src="${assets.images}${plane.image}" alt="Fly ${plane.name}">
          <span>${plane.name}</span>
        </label>
      `).join('')}
    </div>
  </div>
`

export default startScreen
