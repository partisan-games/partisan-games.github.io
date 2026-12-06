import { loadedModel } from '/core3d/assets/models.js'

const rural = (folder, size) => ({ file: `building/rural/${folder}/model.glb`, size, fitVisible: true, receiveShadow: true })

/**
 * The things of a village and a country railway in reserve, for the covers by the line at Oštrelj, each `size` metres
 * from its ground to its top.
 */
export const rurals = {
  'log-pile': { name: 'Složeni trupci', model: rural('log-pile', .9) },
  'tree-stump': { name: 'Panj', model: rural('tree-stump', .75) },
  'mossy-stump': { name: 'Panj sa mahovinom', model: rural('mossy-stump', .9) },
  'root-stump': { name: 'Panj sa korenom', model: rural('root-stump', .75) },
  'rail-fence': { name: 'Plot od letava', model: rural('rail-fence', 1.2) },
  'fence-corner': { name: 'Ugao plota', model: rural('fence-corner', 1.2) },
  palisade: { name: 'Ograda od kolja', model: rural('palisade', 2) },
  haystack: { name: 'Plast sena', model: rural('haystack', 3.5) },
  'open-barn': { name: 'Otvorena štala', model: rural('open-barn', 4.5) },
  'metal-roof-barn': { name: 'Štala sa limenim krovom', model: rural('metal-roof-barn', 5) },
  'trestle-bridge': { name: 'Drveni most', model: rural('trestle-bridge', 6) },
  'arched-footbridge': { name: 'Lučni pešački most', model: rural('arched-footbridge', 2.5) },
  'water-tower': { name: 'Vodotoranj', model: rural('water-tower', 9) },
}

/** A thing of `kind`, one of `rurals`, standing on the ground at its middle. */
export default class Rural {
  constructor(kind) {
    this.mesh = loadedModel(rurals[kind].model).clone(true)
  }
}
