/** Opt-in contacts; idle worlds do not walk native manifolds. Borrowed native values stay borrowed. */
export default class ContactEvents {
  constructor(pointerOf) {
    this.pointerOf = pointerOf
    this.listeners = new Map()
  }

  once(body, callback) {
    this.listeners.set(this.pointerOf(body), { callback, impact: false })
  }

  /** Each solved contact pair, with the horizontal impulse the watched body applies to the other one. */
  onImpact(body, callback) {
    this.listeners.set(this.pointerOf(body), { callback, impact: true })
  }

  remove(body) {
    this.listeners.delete(this.pointerOf(body))
  }

  update(dispatcher, stepped = true) {
    if (!this.listeners.size) return
    for (let i = 0; i < dispatcher.getNumManifolds() && this.listeners.size; i++) {
      const manifold = dispatcher.getManifoldByIndexInternal(i)
      const first = this.pointerOf(manifold.getBody0()), second = this.pointerOf(manifold.getBody1())
      if (!this.listeners.has(first) && !this.listeners.has(second)) continue
      const detailed = stepped && (this.listeners.get(first)?.impact || this.listeners.get(second)?.impact)
      let firstContact = null, strongest = null, peak = -1, x = 0, z = 0
      for (let j = 0; j < manifold.getNumContacts(); j++) {
        const contact = manifold.getContactPoint(j)
        if (contact.getDistance() > 0) continue
        firstContact ??= contact
        if (!detailed) break
        const impulse = contact.getAppliedImpulse()
        const normal = contact.get_m_normalWorldOnB()
        x += impulse * normal.x()
        z += impulse * normal.z()
        if (impulse > peak) {
          peak = impulse
          strongest = contact
        }
      }
      if (!firstContact) continue
      for (const [id, other, isA] of [[first, second, true], [second, first, false]]) {
        const listener = this.listeners.get(id)
        if (!listener || (listener.impact && !detailed)) continue
        const contact = listener.impact ? strongest : firstContact
        const point = isA ? contact.getPositionWorldOnA() : contact.getPositionWorldOnB()
        const position = { x: point.x(), y: point.y(), z: point.z() }
        if (listener.impact) {
          const direction = isA ? -1 : 1
          listener.callback(position, other, { x: x * direction, z: z * direction })
        } else {
          this.listeners.delete(id)
          listener.callback(position, other)
        }
      }
    }
  }

  clear() {
    this.listeners.clear()
  }
}
