/**
 * The names of the parts of a 3D model that the game finds and moves, hides or fires from, as the preparation scripts
 * name them in the model (docs/OBRADA-3D.md). They live in `data/modelParts.json`, which the Python scripts read too.
 * Each is the name three.js gives the node, which drops dots and other reserved marks from the name in the file. A twin
 * tail has a second rudder, `rudder-2`; a wheel is `wheel-<axle>-<side>`, under a `steer-…` node when it steers, and the
 * rod a crank on it drives is `rod-…`. A plane's wheels that fold away are `gear-1`, `gear-2`…, and the bombs it
 * carries `bomb-1`, `bomb-2`…, dropped in that order. Each part of a plane that turns about its own shaft, a
 * propeller or a spinner turning apart from it, is `propeller-1`, `propeller-2`….
 */
import names from '/data/modelParts.json' with { type: 'json' }

export const { turret, gun, muzzle, tracks, ailerons, elevator, rudder, pilot, wheelPrefix, steerPrefix, rodPrefix, gearPrefix,
  bombPrefix, propellerPrefix } = names

export const isWheel = name => name.startsWith(wheelPrefix)
export const isSteer = name => name.startsWith(steerPrefix)
export const isGear = name => new RegExp(`^${gearPrefix}\\d+$`).test(name)
export const isBomb = name => new RegExp(`^${bombPrefix}\\d+$`).test(name)
export const isPropeller = name => new RegExp(`^${propellerPrefix}\\d+$`).test(name)

/** The names of the propellers of a plane's `mesh`, in their order. */
export function propellerNamesOf(mesh) {
  const found = []
  mesh.traverse(part => isPropeller(part.name) && found.push(part.name))
  return found.sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
}
export const isRudder = name => new RegExp(`^${rudder}(-\\d+)?$`).test(name)
/** The wheel a rod `rod-…` hangs on. */
export const wheelOfRod = name => name.startsWith(rodPrefix) && wheelPrefix + name.slice(rodPrefix.length)
/** A vehicle with more turrets numbers them, `turret-2`, each with its own `gun-2`. */
export const isTurret = name => new RegExp(`^${turret}(-\\d+)?$`).test(name)
export const gunOfTurret = name => name.replace(turret, gun)

const exactNames = [turret, gun, muzzle, ...tracks, ...ailerons, elevator, pilot]
const prefixes = [wheelPrefix, steerPrefix, rodPrefix, gearPrefix, bombPrefix, propellerPrefix]

/**
 * The part a node `name` means but spells otherwise than the game looks for it, as `PILOT` for `pilot` or `Wheel-1` for
 * `wheel-1`, or null: such a part the game never finds, and nothing says so but the model standing wrong on screen.
 */
export function misspelledPart(name) {
  const lower = name.toLowerCase()
  const meant = exactNames.find(part => part === lower) ?? prefixes.find(prefix => lower.startsWith(prefix))
    ?? (isRudder(lower) ? rudder : null)
  if (!meant) return null
  const spelled = exactNames.includes(name) || prefixes.some(prefix => name.startsWith(prefix)) || isRudder(name)
  return spelled ? null : meant
}
