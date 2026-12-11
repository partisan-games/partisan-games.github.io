import { accessory } from '/core3d/actor/characters/accessories.js'
import { armiesOf, layMarkings } from '/core3d/markings.js'

/** The names the catalogue gives the markings of each army, as add-ons. */
const armyNames = { luftwaffe: 'Nemačke oznake', wehrmacht: 'Nemačke oznake', ndh: 'Oznake NDH', partisans: 'Partizanske oznake' }

/** The markings of each army a model of `file` can wear, as the add-ons of its story; it wears the first, its own. */
export const markingsOf = file => armiesOf(file).length ? { accessories: armiesOf(file).map(army =>
  accessory(army, armyNames[army], [], mesh => layMarkings(mesh, file, army), 'markings')) } : {}
