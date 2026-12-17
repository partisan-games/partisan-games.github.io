import { accessory } from '/core3d/actor/characters/accessories.js'
import { armiesOf, layMarkings } from '/core3d/markings.js'
import { assets } from '/config.js'

/** The names the catalogue gives the markings of each army, as add-ons. */
const armyNames = { luftwaffe: 'Nemačke oznake', wehrmacht: 'Nemačke oznake', ndh: 'Oznake NDH', 'regia-aeronautica': 'Italijanske oznake',
  'luftwaffe-white-1': 'Oznake Belog 1',
  partisans: 'Partizanske oznake', insurgents: 'Ustaničke oznake', chetniks: 'Četničke oznake', 'red-army': 'Sovjetske oznake', allies: 'Savezničke oznake', usaaf: 'Američke oznake' }

/** The markings of each army a model of `file` can wear, as add-ons, of one group, so one army's at a time; none without. */
export const markingsOf = file => armiesOf(file).length ? armiesOf(file).map(army =>
  accessory(army, armyNames[army], [], mesh => layMarkings(mesh, file, army), 'markings')) : undefined

/** The model file `figure` holds, as config.assets.models names it, which may lie deeper than the figure. */
export function fileOfFigure(figure) {
  let file
  figure?.traverse(object => {
    file ??= object.userData.file
  })
  return file?.slice(assets.models.length)
}
