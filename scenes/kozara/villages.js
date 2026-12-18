import { Group, Matrix4, Quaternion, Vector3 } from 'three'
import { loadedModel } from '/core3d/assets/models.js'
import { instancedCopies } from '/core3d/assets/instancedCopies.js'
import { rurals } from '/core3d/actor/buildings/Rural.js'

/**
 * The villages the column drives through, so the plain is not empty (owner): about `houses` of the lightest rural
 * buildings each, within `spread` metres of the village's place, `clear` metres off the roads and `apart` from one
 * another, turned along the nearest road; the kinds are drawn by their `weight`. Their houses are approximated.
 */
export const village = { houses: 14, spread: 220, clear: 18, apart: 16, tries: 400,
  kinds: { 'wooden-house': 5, 'log-cabin': 4, 'metal-roof-barn': 2, 'open-barn': 2, haystack: 1 } }

/** The models of the villages, to load before the flight. */
export const villageModels = Object.keys(village.kinds).map(kind => rurals[kind].model)

const weighted = Object.entries(village.kinds).flatMap(([kind, weight]) => Array(weight).fill(kind))

/** How far `point` is from the segment `from`–`to`, and the segment's heading. */
function fromRoad(point, { from, to }) {
  const dx = to.x - from.x, dz = to.z - from.z
  const t = Math.max(0, Math.min(1, ((point.x - from.x) * dx + (point.z - from.z) * dz) / (dx * dx + dz * dz)))
  return { distance: Math.hypot(point.x - from.x - dx * t, point.z - from.z - dz * t), yaw: Math.atan2(-dz, dx) }
}

/** The buildings of a village at `at`, off the `roads` (segments of `from` and `to` points): their kind, place and turn. */
export function villageHouses(at, roads, random = Math.random) {
  const houses = []
  for (let i = 0; i < village.tries && houses.length < village.houses; i++) {
    const angle = random() * Math.PI * 2, reach = Math.sqrt(random()) * village.spread
    const point = { x: at.x + Math.cos(angle) * reach, z: at.z + Math.sin(angle) * reach }
    const nearest = roads.map(road => fromRoad(point, road)).reduce((a, b) => a.distance < b.distance ? a : b)
    if (nearest.distance < village.clear) continue
    if (houses.some(house => Math.hypot(house.x - point.x, house.z - point.z) < village.apart)) continue
    houses.push({ kind: weighted[Math.floor(random() * weighted.length)], ...point,
      yaw: nearest.yaw + (random() < .5 ? 0 : Math.PI / 2) })
  }
  return houses
}

const up = new Vector3(0, 1, 0), turn = new Quaternion(), one = new Vector3(1, 1, 1)

/** The villages at `places` on `land`, each kind of building one batch of copies, so they cost a few draws. */
export default function createVillages(land, places, roads, random = Math.random) {
  const houses = places.flatMap(place => villageHouses(land.place(place), roads, random))
  const group = new Group()
  for (const [kind, ones] of Map.groupBy(houses, ({ kind }) => kind)) {
    const placements = ones.map(({ x, z, yaw }) => new Matrix4().compose(new Vector3(x, land.heightAt(x, z), z),
      turn.setFromAxisAngle(up, yaw), one))
    group.add(instancedCopies(loadedModel(rurals[kind].model), placements))
  }
  return group
}
