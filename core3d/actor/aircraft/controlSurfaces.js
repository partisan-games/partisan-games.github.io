import { MathUtils, Quaternion, Vector3 } from 'three'
import * as partNames from '/core3d/assets/partNames.js'

/** How fast a surface follows the stick, as a share of the way left to its goal each second (an exponential approach). */
const following = 8

/** A pilot turns by the ailerons and only helps with the rudder, so it goes a third of its way (owner). */
const rudderShare = 1 / 3

const kinds = { [partNames.ailerons[0]]: 'aileronLeft', [partNames.ailerons[1]]: 'aileronRight', [partNames.elevator]: 'elevator' }

/**
 * The control surfaces of a plane's model that its steering deflects: nodes `aileron-left`, `aileron-right`, `elevator`
 * and `rudder`, with a second one, `rudder-2`, on a twin tail, which turn about their own x axis (the hinge line, wherever
 * the model's axes put it), between the degrees of their `travel` in the extras (`scripts/glb-control-surfaces.py`); a plane without them has none. A
 * command of -1 to 1 is a share of that travel: positive turns the trailing edge down (the rudders to the right),
 * negative the other way.
 */
export function controlSurfacesOf(model) {
  const surfaces = []
  model.traverse(node => {
    const kind = partNames.isRudder(node.name) ? 'rudder' : kinds[node.name]
    if (kind) surfaces.push({ kind, node, rest: node.quaternion.clone() })
  })
  return surfaces
}

const hinge = new Vector3(1, 0, 0)
const turn = new Quaternion()

const angleOf = (node, command) => {
  const [up, down] = (node.userData.travel ?? [0, 0]).map(MathUtils.degToRad)
  return command >= 0 ? command * down : -command * up
}

/**
 * Deflects the surfaces of a plane's `model` as its `body` is steered, smoothly, and back to none when the stick is
 * let go: a roll to the right lifts the right aileron and lowers the left one, which a turn to the right does with the
 * rudder, a third of its way to the right, and climbing lifts the elevator's trailing edge. The body's `steering` is what a player's keys tell it.
 * Gives the controller for the stage, or none when the model has no surfaces.
 */
export default function controlSurfaces(model, body) {
  const surfaces = controlSurfacesOf(model)
  if (!surfaces.length) return null
  const commands = { aileronLeft: 0, aileronRight: 0, elevator: 0, rudder: 0 }
  return {
    update(dt) {
      const { across, climb } = body.steering
      const goals = { aileronLeft: across, aileronRight: -across, elevator: -climb, rudder: across * rudderShare }
      for (const kind of Object.keys(commands)) commands[kind] += (goals[kind] - commands[kind]) * (1 - Math.exp(-following * dt))
      for (const { kind, node, rest } of surfaces) node.quaternion.copy(rest).multiply(turn.setFromAxisAngle(hinge, angleOf(node, commands[kind])))
    },
  }
}
