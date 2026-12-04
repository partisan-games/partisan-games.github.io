import TracerRounds from '/core3d/actor/TracerRounds.js'

/**
 * Every `every`th round of a `shooter` whose rounds strike at once, as `Character` fires them, seen as a tracer flying
 * at `speed` metres a second from `muzzle()`, where it leaves the barrel, to where it strikes. Its meshes sit in its own
 * group, which the scene adds.
 */
export default class StrikeTracers {
  constructor(shooter, { muzzle, speed, every = 4 }) {
    Object.assign(this, { shooter, muzzle, every })
    this.rounds = new TracerRounds({ speed })
    this.mesh = this.rounds.mesh
    this.shots = shooter.shotsFired
  }

  update(dt) {
    const { shooter } = this
    if (shooter.shotsFired > this.shots && shooter.strike && shooter.shotsFired % this.every === 0)
      this.rounds.fire(this.muzzle(), shooter.strike.to)
    this.shots = shooter.shotsFired
    this.rounds.update(dt)
  }

  end() {
    this.rounds.end()
  }
}
