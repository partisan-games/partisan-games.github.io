/** The charge of a shot while it is held, from `min` to `max`; a game draws its `share` with `powerBar` in its own corner. */
export default class PowerMeter {
  constructor({ min, max, chargePerSecond }) {
    this.min = min
    this.max = max
    this.chargePerSecond = chargePerSecond
    this.reset()
  }

  charge(dt) {
    this.value = Math.min(this.max, this.value + this.chargePerSecond * dt)
  }

  reset() {
    this.value = this.min
  }

  get share() {
    return (this.value - this.min) / (this.max - this.min)
  }
}
