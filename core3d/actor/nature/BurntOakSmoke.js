import { Vector3 } from 'three'
import SmokeTrail from '/core3d/actor/aircraft/SmokeTrail.js'

const plume = {
  every: .16, rise: 1.16, startSize: .22, endSize: 1.8,
  life: [3.4, 3.9], opacity: [.24, .34],
}

/** Smoke rises from the split in a placed, stationary burnt oak. */
export default class BurntOakSmoke {
  constructor(tree) {
    this.tree = tree
  }

  update(dt) {
    if (!this.trail) {
      const parent = this.tree.parent
      this.source = parent.worldToLocal(this.tree.localToWorld(new Vector3(.12, 3.35, .16)))
      const scale = this.tree.getWorldScale(new Vector3()).y
      this.trail = new SmokeTrail(parent, scale, plume)
    }
    this.trail.update(dt, this.source, .68)
  }

  clear() {
    this.trail?.clear()
  }

  end() {
    this.trail?.dispose()
  }
}
