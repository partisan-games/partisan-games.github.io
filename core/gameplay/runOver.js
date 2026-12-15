/**
 * How near to a vehicle's middle, in metres, a man dies under it, and from what speed, in km/h either way, by the kind
 * of vehicle: a tank's tracks crush at any speed, an armoured car's wheels only once it rolls.
 */
export const crushing = { tank: { near: 1.5, speed: 0 }, armoredCar: { near: 2, speed: 5 } }

/**
 * The living ones of `men` that a vehicle of `kind` runs over: it is at `x`, `z` and goes `speed` km/h, and a game
 * gives other `measures` than those of its kind.
 */
export default function runOver({ x, z, speed, kind }, men, measures = crushing[kind]) {
  if (Math.abs(speed) < measures.speed) return []
  return men.filter(man => man.alive && Math.hypot(man.x - x, man.z - z) < measures.near)
}
