const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

/**
 * A landed paratrooper prefers nearby rubble ahead, with a line of fire from the actual standing point.
 * If his direct approach is blocked, he takes the closest free open position with a line of fire.
 */
export default function fightingPlace(soldier, { spots, openSpots = [], target, range, reach, behind,
  canFireFrom = () => true, onReserve = () => {} }) {
  const ownDistance = distance(soldier, target)
  const byDistance = (a, b) => distance(a, soldier) - distance(b, soldier)
  const reserve = (spot, position) => {
    spot.taken = true
    onReserve(spot)
    return position
  }
  const rubble = spots.filter(spot => !spot.taken && distance(spot, soldier) <= reach
    && distance(spot, target) < ownDistance && distance(spot, target) + behind <= range).sort(byDistance)
  for (const spot of rubble) {
    const away = distance(spot, target)
    const offset = behind / away
    const position = { x: spot.x + (spot.x - target.x) * offset, z: spot.z + (spot.z - target.z) * offset, cover: spot.height }
    if (canFireFrom(position)) return reserve(spot, position)
  }

  const near = ownDistance <= range ? 1 : range * .9 / ownDistance
  const open = { x: target.x + (soldier.x - target.x) * near, z: target.z + (soldier.z - target.z) * near }
  if (canFireFrom(open)) return near < 1 ? open : null

  const fallback = openSpots.filter(spot => !spot.taken && distance(spot, target) <= range).sort(byDistance).find(canFireFrom)
  return fallback ? reserve(fallback, { x: fallback.x, z: fallback.z }) : null
}
