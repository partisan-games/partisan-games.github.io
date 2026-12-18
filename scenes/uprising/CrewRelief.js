/** Metres a second at which a reserve hurries to the fallen crewman's place, twice his walk (owner, 2026-12-18). */
export const reliefSpeed = 2

/**
 * Who serves one side's mortar (owner, 2026-11-30): its `crew`, and when he falls, the first of the `reserves` still
 * standing, who leaves his post for the crewman's place. There `onArrive(man)` makes him the new crewman and gives
 * him back. The side is beaten once nobody is left to serve the mortar.
 */
export default class CrewRelief {
  constructor({ crew, reserves, onArrive }) {
    Object.assign(this, { crew, onArrive })
    this.reserves = [...reserves]
    this.post = crew.x
    this.runner = null
  }

  get beaten() {
    return !this.crew.alive && !this.runner?.alive && !this.reserves.some(man => man.alive)
  }

  update() {
    if (this.crew.alive) return
    if (!this.runner?.alive) this.sendRunner()
    const { runner } = this
    if (runner && (this.post - runner.x) * Math.cos(runner.yaw) <= 0) {
      this.crew = this.onArrive(runner)
      this.runner = null
    }
  }

  sendRunner() {
    this.runner = this.reserves.find(man => man.alive) ?? null
    if (!this.runner) return
    this.reserves.splice(this.reserves.indexOf(this.runner), 1)
    this.runner.yaw = this.post < this.runner.x ? Math.PI : 0
    this.runner.speed = reliefSpeed
    this.runner.setState('move')
  }
}
