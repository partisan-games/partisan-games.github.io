export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const point = ({ x, z }) => ({ x, z })

/** Streets returns an empty list for a direct route and null for an unreachable destination. */
export function soldierRoute(route, from, to) {
  const via = route(from, to)
  if (via == null) return null
  return { to: { ...to }, via: via.map(point) }
}

/** Retain a visible contact unless a substantially closer one becomes visible. */
export function visibleContact(candidates, previous, from, sees, range = Infinity) {
  let nearest = null
  let nearestDistance = range
  for (const candidate of candidates) {
    if (!candidate.alive) continue
    const away = distance(from, candidate)
    if (away <= nearestDistance && (!nearest || away < nearestDistance) && sees(candidate)) {
      nearest = candidate
      nearestDistance = away
    }
  }
  if (previous && nearest && previous !== nearest && previous.alive && candidates.includes(previous)) {
    const away = distance(from, previous)
    if (away <= range && nearestDistance >= away * .7 && sees(previous)) return previous
  }
  return nearest
}

export class ContactMemory {
  constructor(lifetime = 12) {
    this.lifetime = lifetime
    this.last = null
  }

  remember(target, at = target, lifetime = this.lifetime) {
    this.last = { ...point(at), target }
    this.remaining = lifetime
  }

  update(dt) {
    if (!this.last) return
    this.remaining -= dt
    if (this.remaining <= 0 || !this.last.target.alive) this.last = null
  }
}

/** The scene owns candidates, routes and allowed actions. Actions issue orders to one body. */
export default class SoldierAI {
  constructor(body, { id = 0, scene, actions, profile = {} }) {
    this.body = body
    this.scene = scene
    this.actions = actions
    this.profile = { interval: .4, stay: .8, change: 1, memory: 8, range: Infinity, ...profile }
    this.memory = new ContactMemory(this.profile.memory)
    this.intent = { kind: 'hold', reason: 'waiting', score: 0 }
    this.pending = null
    this.target = null
    this.delay = (id % 8) * this.profile.interval / 8
    this.stay = 0
    this.pinned = 0
  }

  reconsider(reason) {
    this.pending = reason
  }

  pin(seconds = 3) {
    this.pinned = Math.max(this.pinned, seconds)
    this.reconsider('pinned')
  }

  choose(candidates, reason) {
    const ranked = candidates.filter(option => option && option.score >= 0)
    const current = ranked.find(({ kind }) => kind === this.intent.kind)
    const best = ranked.reduce((top, option) => option.score > top.score ? option : top)
    const next = current && !reason && (this.stay > 0 || best.score < current.score + this.profile.change) ? current : best
    if (this.intent.kind !== next.kind || next.route && next.route !== this.intent.route) {
      this.actions.order?.(next)
      this.stay = this.profile.stay
    }
    this.intent = { ...next, reason: reason ?? next.reason }
  }

  update(dt) {
    const { body, scene, actions } = this
    if (!body.alive) return this.end()
    if (dt <= 0 || this.ended) return
    this.delay -= dt
    this.stay -= dt
    this.pinned = Math.max(0, this.pinned - dt)
    this.memory.update(dt)
    const seen = target => target?.alive && distance(body, target) <= this.profile.range && scene.sees(body, target)
    if (this.target && !seen(this.target)) {
      this.target = null
      this.reconsider('lost-contact')
    }
    const firingAt = actions.firingAt?.()
    // Existing fire must stop before the body updates that frame.
    if (firingAt && (this.pinned || !seen(firingAt) || !scene.clearShot(body, firingAt))) actions.ceaseFire?.()
    if (actions.busy?.()) return
    if (this.delay <= 0 || this.pending) {
      this.delay = this.profile.interval
      this.target = visibleContact(scene.candidates(), this.target, body, seen, this.profile.range)
      if (this.target) this.memory.remember(this.target)
      const order = scene.order?.()
      const reason = this.pending ?? (this.orderId !== order?.id ? 'order-changed' : null)
      this.orderId = order?.id
      const options = this.pinned
        ? [...(scene.shelter?.(this) ?? []), { kind: 'shelter', reason: 'pinned', score: 10 }]
        : scene.options?.(this, order) ?? []
      this.choose([{ kind: 'hold', reason: 'stay-at-post', score: 0 }, ...options], reason)
      this.pending = null
    }
    if (this.intent.kind === 'hold') {
      const firing = actions.firingAt?.()
      const allowed = !firing && this.target && scene.clearShot(body, this.target) && scene.allowFire(body, this.target)
      actions.fight(dt, firing || (allowed ? this.target : null))
    } else actions.ceaseFire?.()
    actions.step?.(this.intent, dt)
  }

  end() {
    if (this.ended) return
    this.ended = true
    this.actions.ceaseFire?.()
    this.actions.end?.()
  }
}
