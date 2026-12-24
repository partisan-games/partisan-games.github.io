/**
 * A player's keys on a `FreePlane`, flown by its stick with no aim: W raises its nose and S lowers it
 * (owner), A and D bank it left and right; the up and down arrows open and close the throttle, and the second
 * weapon's key drops a bomb.
 */
export default class FreePlaneKeys {
  constructor(body, input, { canDrop = () => true } = {}) {
    Object.assign(this, { body, input, canDrop })
  }

  handleInput() {
    const { body, input } = this
    const key = name => input[name] ? 1 : 0
    body.aim = null
    body.pitching = key('forward') - key('back')
    body.banking = key('strafeLeft') - key('strafeRight')
    body.throttling = key('lookUp') - key('lookDown')
    if (input.attack2 && this.canDrop()) body.dropBomb()
  }
}
