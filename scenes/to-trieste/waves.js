/**
 * The enemy along the stages of the road, each harder than the one before, as the levels of Vis: the vehicles that
 * come at the column there in turn, whether bunkers stand by the road, and the waves of planes, each sent in turn and
 * again from the first once all have flown. A plane of a wave comes `ahead` metres beyond the others, so a wave flies
 * in as a pair or a formation.
 */
export const stageEnemies = {
  lika: {
    ground: ['motorcycle', 'zundapp-k600', 'truck', 'bmw-r12', 'mercedes-830bl'],
    bunkers: true,
    air: [[{ kind: 'fighter' }]],
  },
  senj: {
    ground: ['sdkfz-231', 'antiTankGun', 'armoredCar', 'pzkpf-612'],
    air: [[{ kind: 'fighter' }, { kind: 'fighter', ahead: 14 }], [{ kind: 'diveBomber' }]],
  },
  rijeka: {
    ground: ['halftrack', 'germanTank', 'marder-ii', 'tank'],
    air: [[{ kind: 'diveBomber' }, { kind: 'diveBomber', ahead: 25 }, { kind: 'diveBomber', ahead: 50 },
      { kind: 'fighter', ahead: 10 }, { kind: 'fighter', ahead: 40 }]],
  },
  trst: {
    ground: ['elefant', 'germanTank', 'halftrack'],
    air: [[{ kind: 'bomber' }, { kind: 'bomber', ahead: 22 }, { kind: 'bomber', ahead: 44 },
      { kind: 'fighter', ahead: 10 }, { kind: 'fighter', ahead: 34 }]],
  },
}

/** Seconds before the first wave of planes, of the rest between two, and the longest a wave keeps the next one waiting. */
export const airWaves = { first: 15, pause: 8, longest: 30 }

/**
 * Sends the waves of planes of the stage the column is in, one at a time: the next once every plane of the last is
 * gone, or it has flown its longest, after a pause, `often` times shorter. `stage()` gives the stage's id,
 * `launch(member)` puts a plane of a wave in play and gives it, `inPlay(plane)` tells whether it still is, and `clock`
 * is the game clock.
 */
export default class AirWaves {
  constructor({ clock, stage, launch, inPlay, often = 1 }) {
    Object.assign(this, { clock, stage, launch, inPlay, often })
    this.planes = []
    this.next = { stage: null, index: 0, at: clock.now + airWaves.first / often }
    this.started = 0
  }

  /** The planes of the wave in the air. */
  get flying() {
    return this.planes.filter(this.inPlay)
  }

  update() {
    const { now } = this.clock
    if (this.planes.length) {
      if (this.flying.length && now - this.started < airWaves.longest) return
      this.planes = []
      this.next.at = now + airWaves.pause / this.often
    }
    if (now < this.next.at) return
    const stage = this.stage()
    if (stage !== this.next.stage) Object.assign(this.next, { stage, index: 0 })
    const { air } = stageEnemies[stage]
    this.planes = air[this.next.index++ % air.length].map(member => this.launch(member))
    this.started = now
  }
}
