import Character from '/core/gameplay/bodies/characters/Character.js'
import Flakvierling from '/core/gameplay/Flakvierling.js'
import FirstPersonView from '/core3d/actor/characters/FirstPersonView.js'
import FlakView from './FlakView.js'
import StrikeTracers from './StrikeTracers.js'

/** The gunner's height and the share of it his eyes are at; the speed of the gun's rounds, in metres a second. */
const gunner = { height: 1.8, eyes: .9 }
const roundSpeed = 900

/**
 * The gunner of a Flakvierling 38, the player, who sits at it and is not seen. `options` are his body's, as where his
 * eyes are by `groundAt`, where he looks and what he fires at; the scene turns the gun his way.
 */
export default function flakGunner(options) {
  return new Character({ size: { length: .4, height: gunner.height, width: .4 }, strikeHeight: gunner.eyes, walks: false,
    // a round a frame: the swing of a shot is over within the frame it is fired
    actions: { attack: 1 / 60 }, ...options })
}

/** How high the gunner's feet are for his eyes to be `eye` metres up. */
export const feetFor = eye => eye - gunner.height * gunner.eyes

/**
 * The gun of the `gunner` and what he sees through `camera` from its seat: its four barrels of the model
 * `description` before him over the world (`FlakView`), every fourth round a tracer, and under the sight the heat of
 * its barrels until they are too hot, then their cooling, and the change of its magazines, twice as long once its
 * loader has fallen (`Flakvierling`). The scene adds the views once he takes the gun.
 */
export function flakSeat(gunner, description, camera) {
  const firearm = new Flakvierling()
  const gun = new FlakView(gunner, description, firearm)
  const muzzle = gun.muzzle.clone()
  const tracers = new StrikeTracers(gunner, { speed: roundSpeed,
    muzzle: () => muzzle.clone().applyQuaternion(camera.quaternion).add(camera.position) })
  // the view places the camera, from which the tracers leave; the gun's own ring sight is the only one
  const sight = new FirstPersonView(gunner, { camera, weaponSrc: null, behind: 0, showTarget: () => false,
    readiness: () => firearm.readiness, heat: () => firearm.heat })
  return { firearm, gun, views: [sight, gun, tracers] }
}
