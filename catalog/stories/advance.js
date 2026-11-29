import { gameTitles } from '/games.js'
import AdvanceSprite from '/core/actor/AdvanceSprite.js'
import SideSoldier, * as sideSoldierModule from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import SideSoldierSprite from '/core/actor/soldiers/SideSoldierSprite.js'
import { yawOf } from './helpers.js'
import * as advanceArt from '/core/actor/advanceArt.js'
import Health from '/core/gameplay/Health.js'
import Flame from '/core/actor/Flame.js'
import scales from '../scales.js'

const pxPerMeter = scales.side
const commanderHit = 'Komandir pogođen'

function story(kind, id, name, game = 'The Germans Advance') {
  return { id, name, art: advanceArt.default[kind], game, pxPerMeter, way: 1, block: advanceArt,
    create(stage, way) {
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
        x: stage.width / 2, state: 'idle', stateTime: 0, crewTime: 0, children: sprite.children,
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
            fire.x = smoke.x = this.x - way * sprite.worldWidth * pxPerMeter * .13
            fire.y = smoke.y = stage.groundY - sprite.height * pxPerMeter * .55
            fire.update(dt * .22)
            smoke.update(dt * .36)
          }
        },
        render(ctx) {
          const hit = this.state === commanderHit
          const damaged = this.health && this.health.current < this.health.maximum
          const name = hit ? 'drive' : this.state
          const shotTime = this.stateTime
          const pose = { name, time: shotTime, x: this.x, y: stage.groundY, scale: pxPerMeter, flip: way }
          const fall = hit && this.crewTime >= hitDuration
          const condition = tank && this.destroyed ? 'dead' : damaged ? 'damaged' : undefined
          sprite.draw(ctx, { ...pose, crewName: fall ? 'dead' : hit ? 'hit' : 'idle',
            crewTime: fall ? this.crewTime - hitDuration : this.crewTime, condition })
          sprite.drawShot(ctx, { ...pose, age: shotTime })
          if (tank && this.state === 'dead') {
            smoke.render(true)
            fire.render()
          }
        },
      }
      stage.add(actor)
      return actor
    },
  }
}

/** A German of `kind` from the advance, a soldier like any other of his view; his bullets hit the stand-in. */
const soldier = (art, kind, id, name, artViews) => ({ id, name, art, game: gameTitles('bitka'), pxPerMeter, way: 1,
  block: sideSoldierModule,
  ...artViews && { artViews, lookLabel: 'Pogled', looks: [
    { id: 'bocno', name: 'Bočno', value: 'side' },
    { id: 'spreda', name: 'Spreda', value: 'front' },
  ] },
  create(stage, way, view = 'side') {
    const body = new SideSoldier({ kind, x: stage.width / 2 / stage.projection.pxPerMeter, y: kind.size.height / 2,
      yaw: yawOf(way), targets: [stage.dummy] })
    stage.add(body, new SideSoldierSprite(body, { art: artViews?.[view] ?? art, projection: stage.projection, camera: stage }))
    return body
  } })

const { sideSoldiers } = sideSoldierModule
const arts = advanceArt.default
export const soldiers = [
  soldier(arts.rifleman, sideSoldiers.germanInfantry, 'advance-strelac', 'Pešadijski strelac'),
  soldier(advanceArt.advanceGunnerViews.side, sideSoldiers.germanGunner, 'advance-mitraljezac', 'Pešadijski mitraljezac (šal)', advanceArt.advanceGunnerViews),
  soldier(advanceArt.advanceBackpackViews.side, sideSoldiers.germanPackInfantry, 'advance-strelac-ranac', 'Pešadijski strelac (ranac)', advanceArt.advanceBackpackViews),
  soldier(advanceArt.advanceOfficerViews.side, sideSoldiers.germanOfficer, 'advance-podoficir', 'Pešadijski podoficir', advanceArt.advanceOfficerViews),
]

export const vehicles = [
  story('tank', 'panzer-iii', 'Panzer III'),
  story('t34', 't34-85', 'T-34-85', 'Otpisani'),
]
