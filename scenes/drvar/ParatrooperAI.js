import SoldierAI, { distance, soldierRoute } from '/core/gameplay/controllers/SoldierAI.js'
import CoverFighter from '/core/gameplay/controllers/CoverFighter.js'
import { frontSoldier } from '/core/gameplay/bodies/soldiers/FrontSoldier.js'

const arrival = .3
const profile = { interval: .5, stay: 1, memory: 6, shelterReach: 12 }

/** The ground plan is for a landed paratrooper. The scene still owns throwing and the fire limit. */
export default class ParatrooperAI {
  constructor(body, { id, targets, places, rubble, open, objective, covers, range, fireRange, route, clear,
    allowed, sees, firingPosition, allowFire, throwGrenade, rise, burst, random, group }) {
    Object.assign(this, { body, id, places, rubble, open, objective, covers, range, route, clear, allowed, firingPosition, group })
    this.held = null
    this.travel = null
    this.first = true
    this.hits = body.hitsTaken
    this.retry = 0
    const fighter = new CoverFighter(body, { targets, range: fireRange, rise, burst, random, sees, clearShot: sees })
    this.ai = new SoldierAI(body, {
      id, profile: { ...profile, range: fireRange },
      scene: {
        candidates: () => targets, sees, clearShot: sees, allowFire,
        options: ai => this.options(ai),
        shelter: ai => this.shelter(ai),
      },
      actions: {
        busy: () => body.state === 'throw' || !this.first && !this.ai.pinned && body.state === 'idle' && throwGrenade(),
        ceaseFire: () => body.ceaseFire(),
        firingAt: () => body.standing && body.state !== 'throw' ? body.target : null,
        // Keep the wave's existing distribution of fire between visible defenders.
        fight: (dt, target) => fighter.update(dt, target ? undefined : null),
        order: option => this.order(option),
        end: () => {
          places.release(this.travel?.spot, id)
          places.release(this.held, id)
        },
      },
    })
    this.ai.reconsider('landed')
  }

  options(ai) {
    const { body } = this
    if (this.travel) return [{ kind: 'move', reason: 'continue-to-position', score: 5, ...this.travel }]
    const target = ai.target ?? ai.memory.last ?? this.objective
    const { first } = this
    this.first = false
    if (!first && this.retry > 0 && !ai.pending) return []
    const displaced = ai.pending === 'cover-lost' || ai.pending === 'route-blocked'
    if (!first && !displaced && (ai.target || this.firingPosition(body)) && !this.advance) return []
    const move = this.position(target, first, Boolean(!ai.target && ai.memory.last))
    if (move) return [{ kind: 'move', reason: first ? 'landed' : 'new-position', score: 5, ...move }]
    this.retry = 2
    return []
  }

  get advance() {
    return this.group?.allows(this)
  }

  get advanceBlocked() {
    return this.retry > 0 || this.body.carriesGrenade
  }

  shelter(ai) {
    if (this.body.inCover) return []
    const move = this.travel?.route.to.cover >= frontSoldier.crouch
      ? this.travel : this.retry <= 0 && this.position(ai.target ?? ai.memory.last ?? this.objective, false, false, true)
    if (move) return [{ kind: 'move', reason: 'find-shelter', score: 12, ...move }]
    if (this.retry <= 0) this.retry = 2
    return []
  }

  position(target, first, search, emergency = false) {
    const { body, places, id, rubble, open, covers, range } = this
    const own = distance(body, target)
    const select = candidates => places.select(id, body, candidates, {
      reach: emergency ? profile.shelterReach : covers.reach,
      allowed: this.allowed, sheltered: (spot, at) => spot.active !== false && distance(body, at) > arrival,
      visible: emergency ? () => true : this.firingPosition, route: this.route,
    })
    const shelter = rubble.flatMap(spot => {
      const away = distance(spot, target)
      if (spot === this.held || !away || !emergency && (away + covers.behind > range || (first || this.advance) && away >= own))
        return []
      const offset = covers.behind / away
      const at = { x: spot.x + (spot.x - target.x) * offset, z: spot.z + (spot.z - target.z) * offset, cover: spot.height }
      if (!first && at.cover < frontSoldier.crouch) return []
      return [{ spot, at, score: distance(body, at) }]
    })
    const preferred = select(shelter)
    if (preferred || emergency) return preferred
    if (!first && !this.advance) {
      if (!search || !this.allowed(target) || distance(body, target) < arrival) return null
      const { x, z } = target
      const route = soldierRoute(this.route, body, { x, z })
      return route ? { route } : null
    }
    const ratio = own <= range ? 1 : range * .9 / own
    const at = { x: target.x + (body.x - target.x) * ratio, z: target.z + (body.z - target.z) * ratio }
    if (this.allowed(at) && this.firingPosition(at)) {
      const route = ratio < 1 && soldierRoute(this.route, body, at)
      if (route) return { route }
      if (ratio === 1) return null
    }
    return select(open.filter(spot => spot !== this.held && distance(spot, target) <= range
      && (!this.advance || distance(spot, target) < own - 1))
      .map(spot => ({ spot, at: { x: spot.x, z: spot.z }, score: distance(body, spot) })))
  }

  order(option) {
    const { body, places, id } = this
    if (option.kind === 'move') {
      if (this.travel && this.travel.spot !== option.spot) places.release(this.travel.spot, id)
      this.travel = { route: option.route, spot: option.spot }
      body.ceaseFire()
      body.moveTo(option.route.to, option.route.via)
    } else if (this.travel) {
      places.release(this.travel.spot, id)
      this.travel = null
      body.stopMoving()
    }
  }

  update(dt) {
    const { body, places, id } = this
    if (!body.alive) return this.ai.end()
    this.retry = Math.max(0, this.retry - dt)
    if (body.hitsTaken !== this.hits) {
      this.hits = body.hitsTaken
      this.retry = 0
      this.ai.pin(.9)
    }
    if (this.held?.active === false) {
      places.release(this.held, id)
      this.held = null
      body.inCover = false
      this.ai.reconsider('cover-lost')
    }
    if (this.travel) {
      const { spot, route } = this.travel
      if (body.state !== 'move' && distance(body, route.to) <= arrival) {
        places.release(this.held, id)
        this.held = spot
        this.travel = null
        this.ai.reconsider('position-reached')
      } else if (spot?.active === false || body.state !== 'move' || !this.routeOpen()) {
        places.release(spot, id)
        this.travel = null
        body.stopMoving()
        this.ai.reconsider('route-blocked')
      } else if (this.held && distance(body, this.departure) > arrival) {
        places.release(this.held, id)
        this.held = null
      }
    }
    if (!this.travel) this.departure = { x: body.x, z: body.z }
    this.ai.update(dt)
  }

  routeOpen() {
    const { body, travel } = this
    if (travel.waypoint === body.waypoint) return true
    travel.waypoint = body.waypoint
    return this.clear(body, body.waypoint)
  }

  end() {
    this.ai.end()
  }
}
