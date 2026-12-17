import { Vector3 } from 'three'
import places from '/data/markings.json' with { type: 'json' }
import { wearMarkings } from '/core3d/markings.js'
import { wornAccessory } from '/core3d/actor/characters/accessories.js'
import { assets } from '/config.js'

/** The names the catalogue gives the pictures of assets/images/markings. */
const markNames = { 'red-star': 'Crvena zvezda', cross: 'Krst', ndh: 'NDH', 'serbian-tricolor': 'Trobojka', 'chetnik-flag': 'Četnička zastava',
  'white-star': 'Bela zvezda', 'star-and-bars': 'Zvezda sa trakama', 'number-421': 'Broj 421', swastika: 'Kukasti krst',
  'unit-sign': 'Znak jedinice', 'wh-plate': 'Tablica', 'kubelwagen-wh-front': 'Prednja tablica', 'kubelwagen-wh-rear': 'Zadnja tablica',
  'potez-5007': 'Broj 5007' }

// a place's numbers kept to what the file needs
const round = value => Math.round(value * 1e4) / 1e4

/**
 * `base`, a marking's place, sized `size` times, moved `across` and `up` its own widths along the surface, to its right
 * and to its top as read from outside, and turned `turn` degrees the way of the clock: a new place.
 */
export function tunedPlace(base, { size, across, up, turn }) {
  const normal = new Vector3(...base.normal).normalize()
  const top = new Vector3(...base.up).projectOnPlane(normal).normalize()
  const right = new Vector3().crossVectors(top, normal)
  const at = new Vector3(...base.at).addScaledVector(right, across * base.width).addScaledVector(top, up * base.width)
  return { ...base, at: at.toArray().map(round), up: top.applyAxisAngle(normal, -turn * Math.PI / 180).toArray().map(round),
    width: round(base.width * size), height: round(base.height * size) }
}

/**
 * Each marking of the model `file`, of each army, as a part of the catalogue's tuning under its add-ons, shown while
 * that army's are worn (AR-48): sized, moved over the surface and turned, its place in data/markings.json copied.
 */
export function markingTuning(file) {
  return Object.entries(places[file] ?? {}).flatMap(([army, list]) => list.map((place, order) => {
    const base = { ...place }
    return {
      id: `oznaka-${army}-${order}`, name: `${markNames[place.mark] ?? place.mark} ${order + 1}`, accessory: army,
      controls: [
        { key: 'size', name: 'Veličina', value: 1, min: .3, max: 3, step: .01 },
        { key: 'across', name: 'Levo–desno', value: 0, min: -3, max: 3, step: .01 },
        { key: 'up', name: 'Dole–gore', value: 0, min: -3, max: 3, step: .01 },
        { key: 'turn', name: 'Okret', value: 0, min: -180, max: 180, step: 1 },
      ],
      apply(stage, values) {
        list[order] = tunedPlace(base, values)
        // laid anew only while its army's are worn, as each army's tuning is set when the figure is shown
        const figure = findFigure(stage.scene, file)
        if (figure && wornAccessory(figure, army).length) wearMarkings(figure, file, army)
      },
      copied: values => JSON.stringify(tunedPlace(base, values)),
    }
  }))
}

/** The figure in `scene` of the model `file`, as config.assets.models names it. */
function findFigure(scene, file) {
  let figure
  scene.traverse(object => {
    if (!figure && object.userData.file === assets.models + file) figure = object
  })
  return figure
}
