import { loadedModel } from '/core3d/assets/models.js'

const piece = (folder, scale, options) => ({ file: `railway/${folder}/model.glb`, scale, ...options })
/** Of a model that sinks below its origin: centred and set with its foot on the ground. */
const onGround = { shouldCenter: true, shouldAdjustHeight: true }

/**
 * The pieces railways are laid of, each scaled so its rails stand as far apart as those of its gauge: the standard
 * gauge 1.58 m outside the rails, the 760 mm one under the wheels of the narrow-gauge cars. A track runs along z,
 * except the narrow one, the lowpoly one and the bridges', which run along x.
 */
export const railwayPieces = {
  bridge: { name: 'Most', model: piece('bridge', 1) },
  'narrow-track': { name: 'Uska pruga', model: piece('narrow-track', .8) },
  'track-sparse': { name: 'Pruga (retki pragovi)', model: piece('track-sparse', .77, { mergeStill: true, ...onGround }) },
  'track-lowpoly': { name: 'Pruga (lowpoly)', model: piece('track-lowpoly', .72, onGround) },
  'truss-bridge': { name: 'Rešetkasti most', model: piece('truss-bridge', 1, onGround) },
  'arch-bridge': { name: 'Lučni most', model: piece('arch-bridge', 1, onGround) },
}

export const trackModel = railwayPieces['track-sparse'].model
export const bridgeModel = railwayPieces.bridge.model
export const narrowTrackModel = railwayPieces['narrow-track'].model

/** A piece of `kind`, one of `railwayPieces`. */
export default class RailwayPiece {
  constructor(kind) {
    this.mesh = loadedModel(railwayPieces[kind].model).clone(true)
    this.mesh.name = kind
  }
}
