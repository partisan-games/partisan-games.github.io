import FrontSoldier from '/core/gameplay/bodies/soldiers/FrontSoldier.js'

/** The same man after landing: a new ground body keeps his wounds and the source of his last hit. */
export default function landedSoldier(parachutist, position) {
  const soldier = new FrontSoldier({ ...position, health: parachutist.health.maximum, throwsGrenades: parachutist.carriesGrenade })
  soldier.health.damage(parachutist.health.maximum - parachutist.health.current)
  soldier.hitsTaken = parachutist.hitsTaken
  soldier.hitBy = parachutist.hitBy
  if (parachutist.dead) soldier.setState('dead')
  return soldier
}
