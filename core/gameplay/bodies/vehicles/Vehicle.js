import Body from '../Body.js'
import modelStatistics from '../../../../data/modelStatistics.json' with { type: 'json' }
import { toughness } from '../../durability.js'

/**
 * The hit box of each vehicle in metres, measured from the earlier pixel vehicles at 30.8 px a metre, how fast it
 * drives in metres a second, and its toughness on the shared scale of `durability`: bullets do not get through the
 * armour of the tank or the armoured train.
 */
export const vehicleKinds = {
  truck: { size: { length: 6.65, height: 2.87, width: 1.71 }, ...toughness('truck'), speed: 4.5, physical: modelStatistics['opel-blitz'] },
  legionTruck: { size: { length: 6.99, height: 2.87, width: 1.71 }, ...toughness('truck'), speed: 4.5, physical: modelStatistics['opel-blitz'] },
  tank: { size: { length: 7.26, height: 3.36, width: 2.14 }, ...toughness('mediumTank'), speed: 1.29, physical: modelStatistics.hummel },
  train: { size: { length: 12.29, height: 4.82, width: 2.21 }, ...toughness('armoredTrain'), speed: 1.29, physical: modelStatistics['bp-42'] },
}

const stand = vehicle => {
  vehicle.vx = 0
}

/** A vehicle stands with its engine running, drives the way it faces, or lies destroyed where it stopped. */
export const vehicleStates = {
  idle: { enter: stand },
  move: {
    update: vehicle => {
      vehicle.vx = vehicle.forward * vehicle.kind.speed
    },
  },
  dead: { enter: stand },
}

/** A truck, tank or train on the ground, facing right (yaw 0) or left (yaw π). */
export default class Vehicle extends Body {
  constructor({ kind = vehicleKinds.truck, states = vehicleStates, ...rest } = {}) {
    super({ size: kind.size, health: kind.health, bulletShare: kind.bulletShare, ...rest, states })
    this.kind = kind
    this.physical = kind.physical
  }

  /** The way it faces and drives: 1 right, -1 left. */
  get forward() {
    return Math.cos(this.yaw) < 0 ? -1 : 1
  }

  setState(name) {
    if ((this.dead && name !== 'dead' && name !== 'wreck') || !this.states.includes(name)) return
    super.setState(name)
  }
}
