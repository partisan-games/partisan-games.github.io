import { smoothstep } from '/core/utils/math.js'
import { freightEngine, wagons } from '/core3d/actor/derived/Train.js'

/**
 * The railway that the bomber follows north down a valley, in metres: `u` is the distance along the flight from where it
 * begins, `x` the distance across the valley from its middle. It is laid out after the valley of the South Morava, its
 * plains and gorges, with stations, factories and villages by the railway; it is not a map
 * ([istorija](README.md#dolina-morave-septembar-1944)). It goes on without
 * end, made `segmentLength` metres at a time after the `chapter`; the seed of the game decides only the details, so
 * the same seed lays the same route.
 */
export const segmentLength = 1000

/** The valley of a segment: a plain or a gorge, its floor's half-width and hills' height. */
const valleyKinds = { plain: { floor: [220, 270], hills: [34, 42] }, gorge: { floor: [115, 130], hills: [48, 54] } }

/**
 * The route is laid out ahead (owner, 2026-12-07): this run of segments, a kilometre each, comes again and again, each
 * time defended more strongly. Each has its `valley`, the `river` on one side of the railway (1 or -1) or winding
 * across it (0), so the bridges come where they are meant to, and the `packages` by the railway; `near` puts the
 * village right by the factories, `escape` a train fleeing to a tunnel, `column` a column on the road.
 */
export const chapter = [
  { valley: 'plain', river: -1, packages: ['station'], column: true },
  { valley: 'gorge', river: 0, packages: [] },
  { valley: 'plain', river: -1, packages: ['factory', 'village'], near: true, column: true, refugees: true },
  { valley: 'plain', river: -1, packages: ['factory', 'refuge'], escape: true, column: true },
  { valley: 'plain', river: -1, packages: ['village', 'refuge'], column: true, refugees: true },
]
/** The plan of segment `index`; the land before the flight is as its first segment. */
export const planOf = index => chapter[Math.max(0, index) % chapter.length]
/** Metres over which one segment's valley turns into the next. */
const blend = 400
/** Metres from the edge of the floor to the top of the hills, and how much farther out the land keeps rising. */
const slope = { run: 150, beyond: .18 }
/** How wide the ground is across the valley. */
export const groundWidth = 900

/**
 * The river: its `half` width, its bed `depth` below the floor and the `banks` round it; where it winds, it does so
 * `wavelength` metres a turn, `swing` metres to each side, never nearer than `margin` to the hills; on one side of
 * the railway it keeps `aside` of the floor's half-width off the middle, meandering `meander` metres.
 */
export const river = { half: 12, banks: 5, depth: 4, wavelength: 1300, swing: 150, margin: 45, aside: .55, meander: 20 }
/** The railway runs almost straight up the valley, `swing` metres to each side over `wavelength`. */
export const railway = { swing: 28, wavelength: 2900, piece: 15.51, span: 16.19 }

/** Where the railway is across the valley at `u`. */
export const railwayAt = u => railway.swing * Math.sin(2 * Math.PI * u / railway.wavelength)

/**
 * The one road along the valley, unbroken (owner), `half` metres wide each way. On the plain it keeps to the side of
 * the railway away from the river, `out` of the floor's half-width off its middle, winding `wave` metres every
 * `wavelength` radians a metre; through a gorge, coming in over `into` metres, it keeps `beside` metres off the railway,
 * and a bridge carries it wherever the winding river crosses it. Round a tunnel's spur it comes to beside the railway
 * over `approach` metres, crosses it slanting, `steep` metres across for each metre along, and goes on the river's side,
 * `detour` metres off the railway, `margin` metres from either mouth, and back.
 */
export const road = { out: .63, wave: 9, wavelength: .009, half: 2.7, into: 400, beside: 25, approach: 250, steep: .8,
  detour: 48, margin: 20 }
/** The road's side of the railway: away from the river of the plain, which the plan keeps on one side. */
const roadSide = -chapter.find(plan => plan.river).river

/**
 * A German column withdrawing north on the road away from the river, ahead of the bomber that overtakes it, on every
 * segment of the plain, long enough to stand out from the air (owner): an armoured car leading one to three tanks and
 * five to eight trucks, `gap` metres apart, at `speed` metres a second, far slower than the bomber; it starts `start`
 * metres into its segment, before the road turns towards a tunnel.
 */
export const column = { tanks: [1, 3], trucks: [5, 8], gap: 16, speed: 8, start: [250, 480] }
/**
 * A column of refugees walking north on the road, `behind` metres behind the German column of their segment, never
 * catching it (owner): `people` of them and `horses` led among them, `gap` metres apart, at `speed` metres a second,
 * each up to `spread` metres to either side of the middle of the road.
 */
export const refugees = { people: [8, 14], horses: [1, 2], gap: 3.5, speed: 1.3, behind: 60, spread: 1.2 }

/** Metres between the tracks of a station, the first siding beside the main line. */
export const sidingGap = 5.5

const between = (random, [min, max]) => min + (max - min) * random()

/** A random number from 0 to 1 that repeats from its `seed`. */
export function seeded(seed) {
  let state = seed >>> 0
  return () => {
    state = state + 0x6D2B79F5 >>> 0
    let t = state
    t = Math.imul(t ^ t >>> 15, t | 1)
    t ^= t + Math.imul(t ^ t >>> 7, t | 61)
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

/** The random numbers of segment `index` of the route of `seed`, each `stream` its own. */
const segmentRandom = (seed, index, stream) => seeded(seed ^ Math.imul(index + 1, 0x9E3779B1) ^ Math.imul(stream + 1, 0x85EBCA6B))

/** A gentle unevenness of the hills, the same at the same place. */
const ripple = (x, u) => Math.sin(x * .031 + u * .017) * Math.sin(u * .023 - x * .011)

/**
 * The packages that stand by the railway (owner, 2026-12-07): a village of civilian houses, which costs points; a
 * station with sidings, trains and one Flakvierling, in plain sight (owner, 2026-12-07); factories with a tower; and at each crossing of the river a bridge with its
 * Flakvierling and riflemen. Each takes `length` metres of the railway; a village stands
 * `apart` metres from a station or factories, unless its plan puts it right by them, to make the game harder.
 */
const packages = {
  station: { length: 280 },
  factory: { length: 180 },
  village: { length: [160, 300], apart: 120 },
  bridge: { reach: 90 },
  refuge: { length: 50, apart: 120 },
}
/**
 * A refuge of people who fled the towns (owner): a peasant cart and `people` of them round it, standing or sitting on
 * the ground, `aside` metres off the railway, on the side away from the river.
 */
const refuge = { people: [6, 10], aside: [60, 90], sitting: .4 }
/** Metres at either end of a segment kept free, so packages of neighbouring segments never meet. */
const segmentMargin = 40
/**
 * The tunnel a train flees to (owner, 2026-12-07): its mouth `at` metres into its segment, `length` metres under a
 * spur of the hills `height` metres high that comes down to the railway from the side away from the river, its front
 * rising over `rise` metres and wider out over `widening` of the distance from the railway; its `edge` metres on the
 * river's side of the railway. The train sets off `start` metres before the mouth at `speed` metres a second, slower
 * than the bomber, so the player has only a few seconds to hit it before it is gone in the tunnel.
 */
export const tunnel = { at: 760, length: 120, height: 20, rise: 12, widening: .5, edge: 45, start: 250, speed: 22 }
/** The beginning of the flight, kept empty while the player takes the controls. */
const quietStart = 350
/**
 * Every `every` segments add one more rifleman to the military packages of a segment, up to `most` (owner, 2026-12-07).
 */
const reinforcement = { every: 2, most: 6 }
/** Every `apart` metres along the railway, on `share` of those stretches, a few riflemen stand by it, `aside` metres off. */
const riflemenPosts = { apart: 350, share: .6, aside: 14 }
/**
 * How a village grows: cross `streets` going out from the railway every `apart` metres or so, `width` wide; houses
 * within `reach` metres of the railway, thinning towards its edge, each with a `yard` round it, up to `houses` of them a
 * metre of its length, tried `tries` times each.
 */
export const growth = { apart: [55, 95], width: 8, reach: 190, yard: 2, houses: .28, tries: 12 }
/** Metres from the railway to the nearest houses of a village. */
const villageInner = 22
/** The metres round its middle that what stands by the railway keeps clear of the others, a house its yard. */
export const room = { house: house => house.radius, station: () => 15, factory: () => 18, tower: () => 4, flak: () => 7, rifleman: () => 1,
  truck: () => 4, 'armored-car': () => 4, tank: () => 4, cart: () => 4, civilian: () => 1, refugee: () => 1,
  'walking-horse': () => 1.5 }

/**
 * The route of `seed`: its valley, river and railway, and segment by segment what stands by the railway. Each thing is
 * `{ kind, u, x }` with `kind` one of house, station, factory, train, fleeing-train, bridge, tower, flak, rifleman, truck,
 * armored-car, tank, cart, civilian, refugee and walking-horse; a vehicle of a column drives north on the road; a house has its
 * size, its `turn` about the upright, its `facade` and the `radius` its yard keeps clear, a train its `cars` from the
 * locomotive back, a fleeing one the mouth of its `tunnel`, a bridge its `spans`, a Flakvierling its `turn`.
 */
export function createRoute(seed) {
  const reaches = new Map()
  /** The floor's half-width and hills' height of segment `index`. */
  function reach(index) {
    if (!reaches.has(index)) {
      const random = segmentRandom(seed, index, 0)
      const kind = valleyKinds[planOf(index).valley]
      reaches.set(index, { floor: between(random, kind.floor), hills: between(random, kind.hills) })
    }
    return reaches.get(index)
  }

  /** The floor's half-width and the hills' height at `u`, each segment turning into the next over `blend` metres. */
  function valleyAt(u) {
    const index = Math.floor(u / segmentLength)
    let { floor, hills } = reach(index - 1)
    for (const next of [index, index + 1]) {
      const t = smoothstep((u - next * segmentLength + blend / 2) / blend)
      floor += (reach(next).floor - floor) * t
      hills += (reach(next).hills - hills) * t
    }
    return { floor, hills }
  }

  /** Where the middle of the river would be at `u` after the plan of segment `index`, on a valley floor `floor` wide. */
  function riverOf(index, u, floor) {
    const side = planOf(index).river
    if (side) return side * floor * river.aside + river.meander * Math.sin(2 * Math.PI * u / river.wavelength)
    // every gorge winds alike from its beginning, so each has its crossings
    return Math.min(river.swing, floor - river.margin) * Math.sin(2 * Math.PI * (u - index * segmentLength) / river.wavelength + .6)
  }

  /** Where the river turns from the course of segment `index - 1` to that of `index`: within a gorge, so it crosses the railway only there. */
  function riverTurn(index) {
    const boundary = index * segmentLength
    if (planOf(index).river === 0) return boundary + blend / 2
    if (planOf(index - 1).river === 0) return boundary - blend / 2
    return boundary
  }

  /** Where the middle of the river is across the valley at `u`, each segment's course turning into the next. */
  function riverAt(u) {
    const index = Math.floor(u / segmentLength), { floor } = valleyAt(u)
    let x = riverOf(index - 1, u, floor)
    for (const next of [index, index + 1])
      x += (riverOf(next, u, floor) - x) * smoothstep((u - riverTurn(next) + blend / 2) / blend)
    return x
  }

  /** Which side of the railway at `u` lies away from the river. */
  const awayFromRiver = u => riverAt(u) > railwayAt(u) ? -1 : 1

  /** How far below the floor the river's bed is at `x`, `u`: deepest in its middle, rising over its banks. */
  function bedAt(x, u) {
    const off = Math.abs(x - riverAt(u))
    const edge = river.half + river.banks
    return off >= edge ? 0 : river.depth * smoothstep(1 - off / edge)
  }

  /** The tunnel of segment `index`, if its plan has one: where its mouth is, and the side its spur comes from. */
  function tunnelOf(index) {
    if (!planOf(index).escape) return null
    const mouth = index * segmentLength + tunnel.at
    return { mouth, end: mouth + tunnel.length, side: awayFromRiver(mouth) }
  }

  /** How high the spur over a tunnel stands at `x`, `u`: none at its mouths, where the railway goes in and out. */
  function spurAt(x, u) {
    const found = tunnelOf(Math.floor(u / segmentLength))
    if (!found || u < found.mouth || u > found.end) return 0
    const across = (x - railwayAt(u)) * found.side
    if (across < -tunnel.edge) return 0
    const run = tunnel.rise + Math.abs(across) * tunnel.widening
    const along = smoothstep((u - found.mouth) / run) * smoothstep((found.end - u) / run)
    return tunnel.height * along * smoothstep((across + tunnel.edge) / (tunnel.edge / 2))
  }

  /** The height of the ground: the flat floor of the valley, the river's bed in it, the hills on either side and a spur over a tunnel. */
  function heightAt(x, u) {
    const { floor, hills } = valleyAt(u)
    const out = Math.abs(x) - floor
    // the spur rises only over its tunnel, so elsewhere the river keeps its bed
    if (out <= 0) return Math.max(-bedAt(x, u), spurAt(x, u) || -Infinity)
    const rise = hills * smoothstep(out / slope.run) + Math.max(0, out - slope.run) * slope.beyond
    return Math.max(rise * (1 + .3 * ripple(x, u)), spurAt(x, u))
  }

  /** Whether `x`, `u` is on the dry floor of the valley, `clear` metres from the river and from the hills. */
  const onFloor = (x, u, clear = 0) =>
    Math.abs(x) < valleyAt(u).floor - clear && Math.abs(x - riverAt(u)) > river.half + river.banks + clear

  const bridgesOf = new Map()
  /**
   * The bridges of segment `index`, where the railway crosses the river: the `u` of the crossing and the `spans` of
   * the bridge, enough for it to reach over the river and its banks as it crosses at its slant.
   */
  function segmentBridges(index) {
    if (!bridgesOf.has(index)) {
      const found = []
      const gap = u => riverAt(u) - railwayAt(u)
      for (let u = Math.max(1, index * segmentLength); u < (index + 1) * segmentLength; u++) {
        if (Math.sign(gap(u)) === Math.sign(gap(u - 1))) continue
        const slant = Math.abs(gap(u + 1) - gap(u - 1)) / 2
        const across = 2 * (river.half + river.banks) / Math.max(slant, .05)
        found.push({ u, spans: Math.max(2, Math.ceil((across + 6) / railway.span)) })
      }
      bridgesOf.set(index, found)
    }
    return bridgesOf.get(index)
  }

  /** The bridges from `from` to `to`, with those whose ends reach into it. */
  function bridges(from, to) {
    const found = []
    for (let index = Math.floor((from - packages.bridge.reach) / segmentLength); index * segmentLength < to + packages.bridge.reach; index++)
      found.push(...segmentBridges(index))
    return found.filter(bridge => bridge.u + bridge.spans * railway.span / 2 >= from && bridge.u - bridge.spans * railway.span / 2 <= to)
  }

  /** Whether the railway at `u` is on a bridge rather than on its bank. */
  const onBridge = u => bridges(u, u).length > 0

  /** Where the road is at `u` beside the railway, `off` metres to the side of positive x. */
  const besideRailway = (u, off) => railwayAt(u) + off
  /** Metres along for the road to slant across from `off` to `to` metres off the railway. */
  const slant = (off, to) => Math.abs(to - off) / road.steep
  /** The road going from `off` to `to` metres off the railway between `from` and `from + slant(off, to)`. */
  const slanting = (u, from, off, to) => besideRailway(u, off + (to - off) * smoothstep((u - from) / slant(off, to)))

  /** How near `u` is to a gorge: 1 within one, falling to 0 `road.into` metres out of it. */
  function nearGorge(u) {
    let near = 0
    for (let index = Math.floor((u - road.into) / segmentLength); index * segmentLength <= u + road.into; index++) {
      if (planOf(index).valley !== 'gorge') continue
      const out = Math.max(index * segmentLength - u, u - (index + 1) * segmentLength, 0)
      near = Math.max(near, smoothstep(1 - out / road.into))
    }
    return near
  }

  /**
   * Where the road is at `u` but for a tunnel's spur: on the plain out on its side, in a gorge, too narrow for that,
   * beside the railway.
   */
  function roadAlong(u) {
    const out = roadSide * (valleyAt(u).floor * road.out + Math.sin(u * road.wavelength + roadSide) * road.wave)
    const gorge = nearGorge(u)
    return besideRailway(u, roadSide * road.beside) * gorge + out * (1 - gorge)
  }

  /** The stretch of road `from` `to` round the spur of segment `index`'s tunnel, if it has one, and its `path`. */
  const detoursOf = new Map()
  function segmentDetour(index) {
    if (!detoursOf.has(index)) {
      const spur = tunnelOf(index)
      let detour = null
      if (spur) {
        const out = roadSide * road.beside, round = -roadSide * road.detour
        const from = spur.mouth - road.margin - slant(out, round), back = spur.end + road.margin
        detour = { from, to: back + slant(round, out), path: u => u < back ? slanting(u, from, out, round) : slanting(u, back, round, out) }
      }
      detoursOf.set(index, detour)
    }
    return detoursOf.get(index)
  }

  /**
   * Where the road is across the valley at `u`: along its side of the valley, and round a tunnel's spur on the river's
   * side, coming to beside the railway over `road.approach` metres before it crosses it.
   */
  function roadOn(u) {
    const index = Math.floor(u / segmentLength)
    const detours = [index - 1, index, index + 1].map(segmentDetour).filter(Boolean)
    const on = detours.find(({ from, to }) => from <= u && u <= to)
    if (on) return on.path(u)
    const near = Math.max(0, ...detours.map(({ from, to }) => smoothstep(1 - Math.max(from - u, u - to) / road.approach)))
    return besideRailway(u, roadSide * road.beside) * near + roadAlong(u) * (1 - near)
  }

  const roadBridgesOf = new Map()
  /**
   * The bridges of the road in segment `index`, wherever it would run in the river or on its banks: the `u` of the
   * middle of each and its `length`, reaching `road.half` metres onto dry ground at either end.
   */
  function segmentRoadBridges(index) {
    if (!roadBridgesOf.has(index)) {
      const found = []
      const wet = u => Math.abs(riverAt(u) - roadOn(u)) < river.half + river.banks + road.half
      for (let u = Math.max(1, index * segmentLength); u < (index + 1) * segmentLength; u++) {
        if (!wet(u) || wet(u - 1)) continue
        let end = u
        while (wet(end + 1)) end++
        found.push({ u: (u + end) / 2, length: end - u + 2 * road.half })
        u = end
      }
      roadBridgesOf.set(index, found)
    }
    return roadBridgesOf.get(index)
  }

  /** The bridges of the road reaching into `from` to `to`. */
  function roadBridges(from, to) {
    const found = []
    for (let index = Math.floor(from / segmentLength) - 1; index * segmentLength < to + segmentLength; index++)
      found.push(...segmentRoadBridges(index))
    return found.filter(bridge => bridge.u + bridge.length / 2 >= from && bridge.u - bridge.length / 2 <= to)
  }

  /** The houses of a village from `from` to `to` on the `side` of the railway, from `inner` metres off it, and its streets. */
  function villageHouses({ from, to, side, inner }, random) {
    const streets = []
    for (let u = from + 20 + random() * 30; u < to; u += between(random, growth.apart)) streets.push(u)
    const middle = (from + to) / 2, half = (to - from) / 2
    const houses = []
    const wanted = Math.round((to - from) * growth.houses)
    for (let tries = 0; houses.length < wanted && tries < wanted * growth.tries; tries++) {
      const u = from + (to - from) * random()
      // nearer the railway and the middle of the village the houses stand closer together
      const out = growth.reach * random() ** 1.5
      if (random() < Math.abs(u - middle) / half * .55 + out / growth.reach * .35) continue
      const width = 8 + random() * 3, depth = 7 + random() * 4
      const radius = Math.hypot(width, depth) / 2 + growth.yard
      if (u - radius < from || u + radius > to) continue
      const street = streets.reduce((near, s) => Math.abs(s - u) < Math.abs(near - u) ? s : near, Infinity)
      if (Math.abs(street - u) < growth.width / 2 + radius) continue
      const x = railwayAt(u) + side * (inner + out)
      // the road along the valley runs through the village, and a column drives along it
      if (Math.abs(x - roadOn(u)) < room.truck() + radius) continue
      if (!onFloor(x, u, radius) || houses.some(house => Math.hypot(house.u - u, house.x - x) < house.radius + radius)) continue
      // a house by a cross street fronts on it, the others front towards the railway, each a little askew
      const turn = (Math.abs(street - u) < radius + 6 ? (u > street ? 0 : Math.PI) : -side * Math.PI / 2) + (random() - .5) * .25
      houses.push({ kind: 'house', u, x, width, depth, height: 5 + random() * 6, turn, facade: Math.floor(random() * 3), radius })
    }
    return { houses, streets }
  }

  /** Whether a `kind` at `u`, `x` stands by the road, not on it, where a column drives. */
  const offRoad = (kind, u, x) => Math.abs(x - roadOn(u)) >= room[kind]() + room.truck()
  /** A tower at `u`, `x`, if it stands on dry floor off the road. */
  const tower = (u, x) => onFloor(x, u, 8) && offRoad('tower', u, x) ? [{ kind: 'tower', u, x }] : []
  /** A Flakvierling at `u`, `x`, turned at random, if it stands on dry floor off the road. */
  const flak = (u, x, random) => onFloor(x, u, 8) && offRoad('flak', u, x) ? [{ kind: 'flak', u, x, turn: random() * Math.PI * 2 }] : []
  /** Riflemen, `count` of them, a few metres apart from `u` on, `aside` metres to `side` of the railway. */
  function riflemen(u, side, aside, count, random) {
    const men = []
    for (let i = 0; i < count; i++) {
      const along = u + i * 4, x = railwayAt(along) + side * (aside + random() * 4)
      if (onFloor(x, along, 2) && offRoad('rifleman', along, x)) men.push({ kind: 'rifleman', u: along, x })
    }
    return men
  }

  /**
   * A bridge with a Flakvierling past it, as the Germans guarded bridges and stations with flak and the open line with
   * towers (owner, 2026-12-15), and two or three riflemen at its end.
   */
  function bridgePackage({ u, spans }, random) {
    const side = awayFromRiver(u + 30)
    const end = u + spans * railway.span / 2 + 6
    return [
      { kind: 'bridge', u, x: railwayAt(u), spans },
      ...flak(u + 70, railwayAt(u + 70) + side * 45, random),
      ...riflemen(end, side, 10, 2 + Math.floor(random() * 2), random),
    ]
  }

  /**
   * A station in the middle of `from` to `to`, with its sidings and trains on them and a Flakvierling past it; its two
   * towers gave way to the bridges' flak, so the fire the bomber meets stays about as it was (owner, 2026-12-15).
   */
  function stationPackage(from, to, random) {
    const middle = (from + to) / 2, side = awayFromRiver(middle)
    const tracks = 2 + Math.floor(random() * 2)
    const stationX = u => railwayAt(u) + side * (sidingGap * (tracks + 1) + 8)
    const trains = Array.from({ length: 2 + Math.floor(random() * 2) }, (_, i) => {
      const u = middle - 90 + 180 * random()
      const cars = [...freightEngine, ...Array.from({ length: 2 + Math.floor(random() * 3) }, () => wagons[Math.floor(random() * wagons.length)])]
      return { kind: 'train', u, x: railwayAt(u) + side * sidingGap * (1 + i % tracks), cars }
    })
    return {
      sidings: Array.from({ length: tracks }, (_, i) => ({ offset: side * sidingGap * (i + 1), from: middle - 130, to: middle + 130 })),
      things: [
        { kind: 'station', u: middle, x: stationX(middle), width: 9, depth: 30, height: 7 },
        ...trains,
        ...onFloor(stationX(middle + 50), middle + 50, 8) ? [{ kind: 'flak', u: middle + 50, x: stationX(middle + 50), turn: random() * Math.PI * 2 }] : [],
      ],
    }
  }

  /** A freight train setting off for the tunnel of `found`, `tunnel.start` metres before its mouth. */
  function fleeingTrain(found, random) {
    const u = found.mouth - tunnel.start
    const cars = [...freightEngine, ...Array.from({ length: 2 + Math.floor(random() * 2) }, () => wagons[Math.floor(random() * wagons.length)])]
    return { kind: 'fleeing-train', u, x: railwayAt(u), cars, tunnel: found.mouth }
  }

  /** A refuge in the middle of `from` to `to`: its cart, and its people standing or sitting round it. */
  function refugePackage(from, to, random) {
    const u = (from + to) / 2, side = awayFromRiver(u)
    const x = railwayAt(u) + side * between(random, refuge.aside)
    if (!onFloor(x, u, 15) || !offRoad('cart', u, x)) return []
    const people = Math.round(between(random, refuge.people))
    const found = [{ kind: 'cart', u, x, turn: random() * Math.PI * 2 }]
    // each keeps the room of what stands, from the cart and from one another
    const clear = at => found.every(other => Math.hypot(at.u - other.u, at.x - other.x) >= room[other.kind]() + room.civilian())
    for (let i = 0, tries = 0; i < people && tries < people * 4; tries++) {
      const angle = random() * Math.PI * 2, distance = room.cart() + 2 + random() * 8
      const at = { u: u + Math.cos(angle) * distance, x: x + Math.sin(angle) * distance }
      if (!clear(at) || !onFloor(at.x, at.u, 2) || !offRoad('civilian', at.u, at.x)) continue
      found.push({ kind: 'civilian', ...at, look: i, sitting: random() < refuge.sitting, turn: random() * Math.PI * 2 })
      i++
    }
    return found
  }

  /** One to three factories by the railway from `from` on, and a tower across from them. */
  function factoryPackage(from, to, random) {
    const side = awayFromRiver((from + to) / 2)
    const factories = []
    for (let u = from + 30, i = 0; u < to - 20 && i < 1 + Math.floor(random() * 3); u += 65, i++) {
      const x = railwayAt(u) + side * (60 + 40 * (i % 2))
      if (onFloor(x, u, 20) && offRoad('factory', u, x)) factories.push({ kind: 'factory', u, x })
    }
    return [...factories, ...tower((from + to) / 2, railwayAt((from + to) / 2) - side * 40)]
  }

  /** Whether `from` to `to` is free of the `taken` stretches, `gap(stretch)` metres from each. */
  const free = (from, to, taken, gap = () => 0) => taken.every(stretch => to + gap(stretch) <= stretch.from || from - gap(stretch) >= stretch.to)

  /**
   * A free stretch of `length` metres within `from` to `to`, `gap(stretch)` metres from each of the `taken` ones and
   * off every bridge's package, tried a few times at random, or none.
   */
  function findStretch(length, from, to, taken, random, gap) {
    const { reach } = packages.bridge
    for (let tries = 0; tries < 20; tries++) {
      const start = from + (to - from - length) * random()
      if (start >= from && free(start, start + length, taken, gap) && !bridges(start - reach, start + length + reach).length)
        return { from: start, to: start + length }
    }
    return null
  }

  /** Riflemen here and there by the railway, two or three together, off the bridges and the packages. */
  function postedRiflemen(from, to, taken, random) {
    const { apart, share, aside } = riflemenPosts
    const men = []
    for (let u = Math.ceil(from / apart) * apart; u < to; u += apart) {
      if (random() > share || onBridge(u) || !free(u - 10, u + 20, taken)) continue
      men.push(...riflemen(u, random() < .5 ? -1 : 1, aside, 2 + Math.floor(random() * 2), random))
    }
    return men
  }

  /** The reinforcements of segment `index`, each by one of the military `stretches`, clear of what already `stands`. */
  function reinforcements(index, stretches, stands, random) {
    const men = []
    if (!stretches.length) return men
    const clear = thing => [...stands, ...men].every(other => Math.hypot(other.u - thing.u, other.x - thing.x) >= (room[other.kind]?.(other) ?? 0) + room[thing.kind]())
    const count = Math.min(Math.floor(index / reinforcement.every), reinforcement.most)
    for (let i = 0, tries = 0; i < count && tries < 30 * reinforcement.most; tries++) {
      const { from, to } = stretches[Math.floor(random() * stretches.length)]
      const u = from + (to - from) * random(), side = random() < .5 ? -1 : 1
      const x = railwayAt(u) + side * (15 + random() * 70)
      const man = { kind: 'rifleman', u, x }
      if (!onFloor(x, u, 2) || !offRoad('rifleman', u, x) || !clear(man)) continue
      men.push(man)
      i++
    }
    return men
  }

  /** The column of segment `index`: an armoured car ahead, to the north, its tanks and then its trucks behind it, back along the route. */
  function columnOf(index, random) {
    const head = index * segmentLength + between(random, column.start)
    const count = range => Array(Math.round(between(random, range)))
    return ['armored-car', ...count(column.tanks).fill('tank'), ...count(column.trucks).fill('truck')].flatMap((kind, i) => {
      const u = head - i * column.gap, x = roadOn(u)
      return u > quietStart && onFloor(x, u, 3) ? [{ kind, u, x, column: true }] : []
    })
  }

  /** The refugees walking behind `vehicles`, the column of segment `index`, its people with their horses among them. */
  function refugeesOf(index, vehicles, random) {
    const tail = vehicles.length ? Math.min(...vehicles.map(({ u }) => u)) : index * segmentLength + column.start[0]
    const kinds = Array(Math.round(between(random, refugees.people))).fill('refugee')
    for (let i = Math.round(between(random, refugees.horses)); i > 0; i--)
      kinds.splice(1 + Math.floor(random() * (kinds.length - 1)), 0, 'walking-horse')
    return kinds.flatMap((kind, i) => {
      const u = tail - refugees.behind - i * refugees.gap, x = roadOn(u) + (random() * 2 - 1) * refugees.spread
      return u > quietStart && onFloor(x, u, 1) ? [{ kind, u, x, walk: true, look: i }] : []
    })
  }

  const segments = new Map()
  /** What stands on segment `index` of the route, in the order of `u`, and the sidings of its station. */
  function segment(index) {
    if (segments.has(index)) return segments.get(index)
    const random = segmentRandom(seed, index, 1)
    const from = Math.max(index * segmentLength, quietStart) + segmentMargin, to = (index + 1) * segmentLength - segmentMargin
    const things = [], sidings = [], military = [], villages = []
    for (const bridge of segmentBridges(index)) {
      things.push(...bridgePackage(bridge, random))
      military.push({ from: bridge.u - packages.bridge.reach, to: bridge.u + packages.bridge.reach, bridge: true })
    }
    if (from < to) {
      const plan = planOf(index)
      const taken = [...military]
      // a village keeps apart from a station and factories, unless the plan puts it right by them
      const gap = plan.near ? 0 : packages.village.apart
      const found = tunnelOf(index)
      if (found) {
        things.push(fleeingTrain(found, random))
        taken.push({ from: found.mouth - tunnel.start - 40, to: found.end + 20 })
      }
      for (const kind of plan.packages) {
        const civil = kind === 'village' || kind === 'refuge'
        const length = kind === 'village' ? between(random, packages.village.length) : packages[kind].length
        const stretch = findStretch(length, from, to, taken, random, other => !other.bridge && other.civil !== civil ? gap : 0)
        if (!stretch) continue
        taken.push({ ...stretch, civil })
        if (kind === 'refuge') {
          things.push(...refugePackage(stretch.from, stretch.to, random))
          continue
        }
        if (civil) {
          const village = { from: stretch.from, to: stretch.to, side: awayFromRiver((stretch.from + stretch.to) / 2), inner: villageInner }
          const { houses, streets } = villageHouses(village, random)
          things.push(...houses)
          villages.push({ ...village, streets })
          continue
        }
        military.push(stretch)
        if (kind === 'factory') things.push(...factoryPackage(stretch.from, stretch.to, random))
        else {
          const station = stationPackage(stretch.from, stretch.to, random)
          things.push(...station.things)
          sidings.push(...station.sidings)
        }
      }
      things.push(...postedRiflemen(from, to, taken, random))
    }
    things.push(...reinforcements(index, military, things, random))
    const vehicles = planOf(index).column ? columnOf(index, segmentRandom(seed, index, 2)) : []
    things.push(...vehicles)
    if (planOf(index).refugees) things.push(...refugeesOf(index, vehicles, segmentRandom(seed, index, 3)))
    const laid = { things: things.sort((a, b) => a.u - b.u), sidings, villages }
    segments.set(index, laid)
    return laid
  }

  /** The sidings of the stations from `from` to `to`. */
  function sidings(from, to) {
    const found = []
    for (let index = Math.floor(from / segmentLength); index * segmentLength < to; index++)
      found.push(...segment(index).sidings.filter(siding => siding.to > from && siding.from < to))
    return found
  }

  /** The villages reaching into `from` to `to`, each with its `side`, the `inner` metres off the railway and its `streets`. */
  function villages(from, to) {
    const found = []
    for (let index = Math.floor(from / segmentLength); index * segmentLength < to; index++)
      found.push(...segment(index).villages.filter(village => village.to > from && village.from < to))
    return found
  }

  /** The tunnels reaching into `from` to `to`: the `mouth` and `end` of each along the railway. */
  function tunnels(from, to) {
    const found = []
    for (let index = Math.floor(from / segmentLength); index * segmentLength < to; index++) {
      const one = tunnelOf(index)
      if (one && one.end >= from && one.mouth <= to) found.push(one)
    }
    return found
  }

  /** Forgets the segments before `index`, which the flight has left behind. */
  function forget(index) {
    for (const map of [reaches, bridgesOf, detoursOf, roadBridgesOf, segments])
      for (const key of map.keys()) if (key < index - 1) map.delete(key)
  }

  return { valleyAt, riverAt, heightAt, roadOn, roadBridges, onFloor, bridges, onBridge, tunnels, segment, sidings, villages, forget }
}
