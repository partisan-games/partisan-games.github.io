import { distance, soldierRoute } from './SoldierAI.js'

/** A position can be held by one body; the previous position is kept until arrival. */
export default class CoverPlaces {
  constructor() {
    this.holders = new Map()
  }

  free(spot, owner) {
    return !this.holders.has(spot) || this.holders.get(spot) === owner
  }

  holder(spot) {
    return this.holders.get(spot)
  }

  claim(spot, owner) {
    if (!this.free(spot, owner)) return false
    this.holders.set(spot, owner)
    return true
  }

  release(spot, owner) {
    if (this.holders.get(spot) === owner) this.holders.delete(spot)
  }

  invalidate(spot) {
    this.holders.delete(spot)
  }

  /** Filters cheap constraints before checking shelter, sight and routes to the best candidates. */
  select(owner, from, candidates, { limit = 4, reach = Infinity, allowed, sheltered, visible, route }) {
    const nearby = candidates.filter(({ spot, at }) => this.free(spot, owner) && distance(from, at) <= reach && allowed(at))
    nearby.sort((a, b) => a.score - b.score)
    for (const { spot, at } of nearby.slice(0, limit)) {
      if (!sheltered(spot, at) || !visible(at)) continue
      const path = soldierRoute(route, from, at)
      if (path && this.claim(spot, owner)) return { spot, route: path }
    }
    return null
  }
}
