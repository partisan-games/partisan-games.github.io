import AdvanceSprite from './AdvanceSprite.js'
import Health from '/core/gameplay/Health.js'
import Flame from './Flame.js'

const commanderHit = 'Komandir pogođen'

/** The catalogue tank, placed in screen pixels; its owner moves the placement, not its animation. */
export default function createAdvanceActor(kind, place) {
  const sprite = new AdvanceSprite(kind)
  const { clips } = sprite.sheet.art
  const hitDuration = sprite.crew?.seconds('hit')
  const tank = Boolean(sprite.damage)
  const states = Object.keys(clips)
  if (sprite.crew) states.push(commanderHit)
  if (tank) states.push('dead', 'wreck')
  const fire = tank && new Flame(0, 0, { reuseParticles: true })
  const smoke = tank && new Flame(0, 0, { reuseParticles: true })
  const actor = {
    place,
    x: place.x, state: 'idle', stateTime: 0, crewTime: 0, crewVisible: true, children: sprite.children,
    states,
    get destroyed() {
      return this.state === 'dead' || this.state === 'wreck'
    },
    ...(tank && {
      health: new Health(),
      takeHit(damage) {
        if (!this.health.alive) return false
        const killed = this.health.damage(damage)
        if (killed) this.setState('dead')
        return killed
      },
    }),
    setState(state) {
      if (!states.includes(state) || (this.destroyed && state !== 'dead' && state !== 'wreck')) return
      if (state !== commanderHit || this.state !== 'drive') this.stateTime = 0
      if (state === commanderHit || this.state === commanderHit) this.crewTime = 0
      this.state = state
      if (this.destroyed && this.health) this.health.damage(this.health.current)
      if (state === 'wreck') {
        fire.clear()
        smoke.clear()
      }
    },
    update(dt) {
      this.stateTime += dt
      this.crewTime += dt
      if (tank && this.state === 'dead') {
        fire.x = smoke.x = this.x - place.direction * sprite.worldWidth * place.pixelsPerMeter * .13
        fire.y = smoke.y = place.feet - sprite.height * place.pixelsPerMeter * .55
        fire.update(dt * .22)
        smoke.update(dt * .36)
      }
    },
    render(ctx) {
      const hit = this.state === commanderHit
      const damaged = this.health && this.health.current < this.health.maximum
      const name = hit ? 'drive' : this.state
      const shotTime = this.stateTime
      const pose = { name, time: shotTime, x: this.x, y: place.feet, scale: place.pixelsPerMeter, flip: place.direction }
      const fall = hit && this.crewTime >= hitDuration
      const condition = tank && this.destroyed ? 'dead' : damaged ? 'damaged' : undefined
      sprite.draw(ctx, { ...pose, crewName: fall ? 'dead' : hit ? 'hit' : 'idle',
        crewTime: fall ? this.crewTime - hitDuration : this.crewTime, crewVisible: this.crewVisible, condition })
      sprite.drawShot(ctx, { ...pose, age: shotTime })
      if (tank && this.state === 'dead') {
        smoke.render(true)
        fire.render()
      }
    },
  }
  return actor
}
