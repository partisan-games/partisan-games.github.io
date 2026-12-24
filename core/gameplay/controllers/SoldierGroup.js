import { distance } from './SoldierAI.js'

/** Local readiness and fresh, deduplicated reports determine which member may advance. */
export default class SoldierGroup {
  constructor({ reach = 22, advantage = 1.4, interval = 1, freshness = 2 } = {}) {
    Object.assign(this, { reach, advantage, interval, freshness })
    this.contacts = new Map()
    this.next = 0
    this.ready = []
    this.permitted = new Set()
  }

  update(dt, members) {
    if (dt <= 0) return
    this.next -= dt
    for (const [target, note] of this.contacts) {
      note.remaining -= dt
      if (!target.alive || note.remaining <= 0) this.contacts.delete(target)
    }
    if (this.next > 0) return
    this.next = this.interval
    this.ready = [...members].filter(member => member.body.alive && !member.ai.pinned)
    this.permitted.clear()
    for (const member of this.ready) {
      const report = member.ai.memory.last
      if (member.ai.target === report?.target && report)
        this.contacts.set(report.target, { x: report.x, z: report.z, remaining: this.freshness })
    }
    for (const member of this.ready) {
      if (!member.ai.target || member.advanceBlocked || member.travel || member.body.state !== 'idle' || !member.body.inCover)
        continue
      const nearby = other => distance(member.body, other.body) <= this.reach
      if (this.ready.some(other => nearby(other) && (other.travel || this.permitted.has(other)))) continue
      const defenders = [...this.contacts.values()].filter(note => distance(member.ai.target, note) <= this.reach).length
      const strength = this.ready.filter(other => nearby(other) && other.ai.target && other.body.state !== 'throw').length
      if (defenders && strength >= Math.max(3, defenders * this.advantage)) this.permitted.add(member)
    }
  }

  allows(member) {
    return this.permitted.has(member)
  }
}
