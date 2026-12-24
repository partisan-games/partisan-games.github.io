import { firearmOf } from './Firearm.js'
import HeatedFirearm from './HeatedFirearm.js'

/**
 * A Flakvierling 38 as its gunner fires it, its barrels heating as `HeatedFirearm`'s: its loader changes the four
 * magazines in their seconds, and once he has fallen the gunner changes them alone, in twice the time.
 */
export default class Flakvierling extends HeatedFirearm {
  constructor() {
    super(firearmOf('flakvierling38'))
    this.loaderReload = this.reload
  }

  get loaderDown() {
    return this.reload > this.loaderReload
  }

  set loaderDown(down) {
    this.reload = this.loaderReload * (down ? 2 : 1)
  }
}
