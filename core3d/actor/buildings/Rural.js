import { loadedModel } from '/core3d/assets/models.js'

const rural = (folder, size) => ({ file: `building/rural/${folder}/model.glb`, size, fitVisible: true, receiveShadow: true })

/**
 * The things of a village and a country railway in reserve, for the covers by the line at Oštrelj, and its houses, each
 * `size` metres from its ground to its top.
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
  corn: { name: 'Kukuruz', model: { catalogId: 'selo-corn', file: 'nature/corn/model.glb', size: 2.25, fitVisible: true, receiveShadow: true } },
  'open-barn': { name: 'Otvorena štala', model: rural('open-barn', 4.5) },
  'metal-roof-barn': { name: 'Štala sa limenim krovom', model: rural('metal-roof-barn', 5) },
  'trestle-bridge': { name: 'Drveni most', model: rural('trestle-bridge', 6) },
  'arched-footbridge': { name: 'Lučni pešački most', model: rural('arched-footbridge', 2.5) },
  'water-tower': { name: 'Vodotoranj', model: rural('water-tower', 9) },
  'snowy-cabin': { name: 'Brvnara pod snegom', model: rural('snowy-cabin', 5.03) },
  'wooden-house': { name: 'Drvena kuća', model: rural('wooden-house', 6.85) },
  'log-cabin': { name: 'Brvnara sa tremom', model: rural('log-cabin', 4.79) },
  'brick-house': { name: 'Kuća od cigle', model: rural('brick-house', 10.89) },
}

/** A thing of `kind`, one of `rurals`, standing on the ground at its middle. */
export default class Rural {
  constructor(kind) {
    this.mesh = loadedModel(rurals[kind].model).clone(true)
  }
}
