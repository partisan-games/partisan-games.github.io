/** Bullet's own most force of one wheel's spring, in newtons: enough for a light car. */
const bulletLimit = 6000
const gravity = 9.81

/**
 * The most force one wheel's spring gives a vehicle of `mass` kilograms: Bullet's own, or half the vehicle's weight
 * if more, twice what one of four wheels carries standing. Under Bullet's 6000 N four springs could not hold an
 * armoured car of five tonnes: its body lay on the ground and would not move.
 */
export const suspensionLimit = mass => Math.max(bulletLimit, mass * gravity / 2)
