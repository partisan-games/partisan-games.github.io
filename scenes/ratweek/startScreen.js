import { assets } from '/config.js'
import { pictureChoiceScreen } from '/ui/UI.js'

/** The planes to choose from, the ones of Ratweek first, by their modules and names. */
export const planes = [['Liberator', 'B-24 Liberator'], ['FlyingFortress', 'B-17 Flying Fortress'], ['Mitchell', 'B-25 Mitchell'], ['Beaufighter', 'Bristol Beaufighter']].map(([id, name]) => ({ id, name }))

/** The plane to choose before the flight. */
const startScreen = classes => pictureChoiceScreen(classes, {
  title: 'Choose your aircraft', layout: 'filled-two-by-two-select',
  choices: planes.map(({ id, name }) => ({ id, name, image: `${assets.images}scenes/ratweek/${id}.webp`, alt: `Fly ${name}` })),
})

export default startScreen
