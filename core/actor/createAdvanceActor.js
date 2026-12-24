import AdvanceSprite from './AdvanceSprite.js'
import Health from '/core/gameplay/Health.js'
import Flame from './effects/Flame.js'

const commanderHit = 'commanderHit'
/** It moves by driving: the standard `move` state plays its `drive` clip. */
const clipOf = state => state === 'move' ? 'drive' : state

/**
 * The catalogue tank, placed in screen pixels; its owner moves the placement, not its animation. Its commander falls
 * when hit and lies dead over the hatch of the burning tank, and its cold wreck shows no crew.
 */
export default function createAdvanceActor(kind, place) {
  const sprite = new AdvanceSprite(kind)
  const { clips } = sprite.sheet.art
  const tank = Boolean(sprite.damage)
  const states = Object.keys(clips).map(clip => clip === 'drive' ? 'move' : clip)
  if (sprite.crew) states.push(commanderHit)
  if (tank) states.push('dead', 'wreck')
  const fire = tank && new Flame(0, 0, { reuseParticles: true })
  const smoke = tank && new Flame(0, 0, { reuseParticles: true })
  const actor = {
    place,
    x: place.x, state: 'idle', stateTime: 0, crewTime: 0, crewVisible: true, children: sprite.children,
    /** Seconds since the commander was hit, or null while he looks out. */
    commanderDown: null,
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
      if (state !== commanderHit || this.state !== 'move') this.stateTime = 0
      if (state === commanderHit || this.state === commanderHit) this.crewTime = 0
      if (state === commanderHit) this.commanderDown = 0
      else if (state === 'dead') this.commanderDown ??= sprite.crew?.seconds('hit') ?? null
      else if (!this.destroyed) this.commanderDown = null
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
      if (this.commanderDown !== null) this.commanderDown += dt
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
      const name = hit ? 'drive' : clipOf(this.state)
      const shotTime = this.stateTime
      const pose = { name, time: shotTime, x: this.x, y: place.feet, scale: place.pixelsPerMeter, flip: place.direction }
      const condition = tank && this.destroyed ? 'dead' : damaged ? 'damaged' : undefined
      sprite.draw(ctx, { ...pose, ...sprite.crewPose(this.commanderDown, this.crewTime),
        crewVisible: this.crewVisible && this.state !== 'wreck', condition })
      sprite.drawShot(ctx, { ...pose, age: shotTime })
      if (tank && this.state === 'dead') {
        smoke.render(true)
        fire.render()
      }
    },
  }
  return actor
}
