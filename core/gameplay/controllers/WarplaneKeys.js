/**
 * Flies a warplane from a player's input, which the scene makes: the arrows move it across and up, attack held fires
 * its `guns`, if it has them, and the bomb key, `bombKey`, or the bomb button on a touch screen (`special`), held, lets
 * go its bombs or rockets as fast as they load, by `release`.
 */
export default class WarplaneKeys {
  constructor(body, input, { bombKey, guns = null, release = () => body.dropBomb() } = {}) {
    Object.assign(this, { body, input, bombKey, guns, release })
  }

  update() {
    const { body, input, guns } = this
    const way = (more, less) => (more ? 1 : 0) - (less ? 1 : 0)
    body.steer({ across: way(input.right, input.left), climb: way(input.up, input.down) })
    if (input.keyboard?.pressed[this.bombKey] || input.screen?.special) this.release()
    if (guns) guns.firing = !body.landing && Boolean(input.attack)
  }

  end() {
    this.input.end?.()
  }
}
