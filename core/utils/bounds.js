import { viewport } from '../io/canvas2d.js'

/** Whether `object`, by its middle, its `width` and `height`, has wholly left what the screen shows on a side. */
export const exitedBottomFully = object => object.y > viewport.height + object.height / 2
export const exitedTopFully = object => object.y < -object.height / 2
export const exitedRightFully = object => object.x > viewport.width + object.width / 2
export const exitedLeftFully = object => object.x < -object.width / 2

export const offScreen = object => exitedLeftFully(object) || exitedRightFully(object) || exitedTopFully(object) || exitedBottomFully(object)
