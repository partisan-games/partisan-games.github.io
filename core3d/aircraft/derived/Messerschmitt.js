import modelStatistics from '/data/modelStatistics.json' with { type: 'json' }
import { pair, single } from './ww2Aircraft.js'

const body = { file: 'aircraft/messerschmitt-bf-109/model.glb', scale: 1 }

/** What to load; the game awaits requestModels(models) before it creates the plane. */
export const models = [body]

/**
 * How it looks, for a warplane made of a body and its model, and what it really was, a Bf 109 K-4, with the cannon in
 * gondolas under its wings that its model has (R VI), besides the machine guns in its cowling and the cannon in the hub.
 */
export const description = { model: body, propellerNames: ['Propeller'], physical: modelStatistics['bf-109'],
  guns: [pair('mg131', 300, { ahead: 3, up: .05, side: .15 }), single('mk108', 65, { ahead: 4.15, up: -.43, side: -.03 }),
    pair('mg151', 135, { ahead: 2.5, up: -.81, side: 2 })] }
