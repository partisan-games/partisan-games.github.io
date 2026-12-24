import { sceneOf } from '/core3d/helpers.js'

/** The limbs of a figure that nobody sees move in one frame of so many. */
export const unseenFrames = 4

/**
 * How often the limbs of the figure `mesh` move: in every frame while the camera draws it or its shadow, and otherwise
 * only now and then, by all the time that has passed, as posing the bones is most of what a soldier costs a phone.
 * `Scene3D` counts the frames its scene has drawn (`userData.drawn`); a figure in no drawn scene moves in every frame.
 */
export default class LimbPace {
  constructor(mesh) {
    this.mesh = mesh
    this.pending = 0
    this.waited = Infinity
    /** Set by a scene that itself takes away what stands out of the camera's sight. */
    this.outOfSight = false
    const see = () => {
      this.seenIn = sceneOf(mesh)?.userData.drawn
    }
    mesh.traverse(part => {
      if (part.isMesh) part.onBeforeRender = part.onBeforeShadow = see
    })
  }

  get seen() {
    if (this.outOfSight) return false
    const drawn = sceneOf(this.mesh)?.userData.drawn
    return drawn === undefined || this.seenIn === drawn
  }

  /** The seconds to move the limbs by in this frame of `dt` seconds, or null to leave them; one seen moves `every` so many. */
  due(dt, every = 1) {
    this.pending += dt
    if (++this.waited < (this.seen ? every : unseenFrames)) return null
    const { pending } = this
    this.pending = this.waited = 0
    return pending
  }
}
