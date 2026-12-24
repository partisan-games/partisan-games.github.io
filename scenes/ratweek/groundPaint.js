import * as THREE from 'three'
import { growth, railwayAt, river, road, seeded } from './route.js'

/**
 * The picture of the ground, painted for each piece of land from its route: fields in strips across the valley floor,
 * meadows by the river, the railway and the hills, the bare banks of the river, darker slopes with groves, the road
 * along the valley, across the rails where it crosses them, and the yards and streets of the villages. Each pixel is
 * `pixel` metres, `samples` × `samples` points of the ground averaged into it.
 */
const pixel = { across: 2.34, along: 4.4 }
const samples = 2
/** The size of the fine grid that flecks and field strips are laid on, in metres. */
const grain = { across: 900 / 512, along: 9020 / 4096 }

/** The sRGB bytes of each of the `values`, as the picture stores them. */
const colors = values => values.split(' ').map(hex => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16)))
const fields = colors('#8a9060 #9e905e #778658 #a1996c #868353 #908062 #a29c73 #7c8c64')
const slopes = colors('#838b64 #78845d #6b7755 #606d4e #566348')
const bare = colors('#b1a17d #b6a783 #a39872')
const roadColors = colors('#a59270 #b8a685 #c5b493')
const yards = colors('#93886b #9a8f76 #a2977e')
const meadows = colors('#818b63 #899266 #91976b')

/** The across-valley samples stay the same even when the next mission generates a different route. */
export function groundPaintColumns(width) {
  const count = Math.round(width / pixel.across), step = width / count / samples
  return Array.from({ length: count * samples }, (_, i) => {
    const x = -width / 2 + (i + .5) * step
    return { x, grainColumn: Math.floor((x + 450) / grain.across), fieldBend: Math.sin(x * .03) * 8 }
  })
}

/** `value` modulo `n`, never negative. */
const mod = (value, n) => (value % n + n) % n
const tint = (color, amount) => color.map(value => Math.max(0, Math.min(255, value + amount)))

const bands = new Map()
/** The fields of a band across the valley: where each begins and its crop, the way of its rows and their phase. */
function parcels(band) {
  if (!bands.has(band)) {
    if (bands.size > 400) bands.clear()
    const random = seeded(1944 + band * 6791)
    const edges = [-560], crops = []
    while (edges.at(-1) < 560) {
      edges.push(edges.at(-1) + 25 + Math.floor(random() * 51))
      crops.push({ crop: Math.floor(random() * fields.length), rows: Math.floor(random() * 4), phase: Math.floor(random() * 9) })
    }
    bands.set(band, { edges, crops })
  }
  return bands.get(band)
}

/**
 * The roads at `u`, each `[left, right, shoulder, over]`, `over` if it crosses the rails: the road along the valley `at`
 * with a lane to the railway now and then, and a village's streets.
 */
function roadsAt(u, at, track, villages) {
  const roads = [[at, at, road.half, Math.abs(at - track) < 10]]
  const side = Math.sign(at - track)
  if (Math.abs(at - track) > 17 + road.half && mod(u + (side > 0 ? 23 : 109), 207) < 5.4) {
    const inner = track + side * 17
    roads.push([Math.min(inner, at), Math.max(inner, at), 0])
  }
  for (const village of villages) {
    if (u < village.from || u > village.to) continue
    const inner = track + village.side * (village.inner - 4)
    roads.push([inner, inner, 3.6])
    village.streets.forEach((street, index) => {
      if (Math.abs(u - street) >= growth.width / 2) return
      const outer = inner + village.side * growth.reach * (.74 + index % 4 * .065)
      roads.push([Math.min(inner, outer), Math.max(inner, outer), 0])
    })
  }
  return roads
}

/** The colour of the ground at `x` across the row at `u` of the valley. */
function groundColor({ x, grainColumn: column, fieldBend }, row) {
  const { u, line, bend, floor, water, track, roads, village } = row
  const fleck = mod(column * 53 + line * 97 + (Math.floor(column / 3) ^ Math.floor(line / 3)) * 31, 41)
  const bank = Math.abs(x - water), edge = river.half + river.banks
  const out = Math.abs(x) - floor
  const cross = x - bend
  const up = u + x * .17 + fieldBend
  const { edges, crops } = parcels(Math.floor(up / 59))
  let index = edges.findIndex(edgeAt => edgeAt > cross) - 1
  if (index < 0) index = edges.length - 2
  const { crop, rows, phase } = crops[index]
  let color
  if (bank < edge - 1) color = bare[fleck > 4 ? 0 : fleck % bare.length]
  else if (out > 5) {
    const shade = Math.min(slopes.length - 1, Math.max(0, Math.floor((out + Math.sin(u * .038 + x * .046) * 15) / 39)))
    color = slopes[shade]
    const grove = Math.sin(x * .089 + u * .038) + Math.sin(u * .051 - x * .021) + Math.cos(x * .019 + u * .072)
    if (grove > .65) color = tint(color, -9)
    else if (grove < -1.55) color = tint(color, 7)
  } else if (out > -13 || bank < edge + 7 || Math.abs(x - track) < 8) color = meadows[phase % meadows.length]
  else if (village && (x - track) * village.side > 12 && (x - track) * village.side < 117) color = yards[phase % yards.length]
  else {
    color = fields[crop]
    const border = Math.min(cross - edges[index], edges[index + 1] - cross, mod(up, 59), 59 - mod(up, 59))
    const strip = mod((rows % 2 ? up : cross) + phase + Math.sin(x * .028 + u * .022) * 2, rows ? 6.5 : 9.5)
    if (border < 2) color = tint(color, border < 1.2 ? -14 : 7)
    else if (rows !== 3 && strip < 1.75) color = tint(color, [0, 2, 4, 7].includes(crop) ? 8 : -8)
  }
  if (out < -4 && bank > edge + 2)
    for (const [left, right, shoulder, over] of roads)
      if (left - shoulder <= x && x <= right + shoulder && (over || Math.abs(x - track) > 8)) {
        color = left + 1 < x && x < right - 1 || Math.abs(x - left) < 1 ? roadColors[fleck < 10 ? 2 : 1] : roadColors[0]
        break
      }
  return tint(color, fleck < 3 ? 5 : fleck > 38 ? -5 : 0)
}

/**
 * The picture of the ground of `route` from `from` to `to`, `width` metres across: its first row at `from`, its first
 * column at the left edge.
 */
export function paintGround(route, from, to, width, across = groundPaintColumns(width)) {
  const columns = across.length / samples, lines = Math.max(1, Math.round((to - from) / pixel.along))
  const data = new Uint8Array(columns * lines * 4)
  const villages = route.villages(from, to)
  const stepAlong = (to - from) / lines / samples
  for (let j = 0; j < lines; j++) {
    const rows = Array.from({ length: samples }, (_, b) => {
      const u = from + (j * samples + b + .5) * stepAlong
      const { floor } = route.valleyAt(u), track = railwayAt(u)
      const water = route.riverAt(u)
      const bend = Math.sin(u * .019) * 5 + Math.sin(u * .0047) * 13 + water * .064
      return { u, floor, water, track, bend, line: Math.floor(u / grain.along), roads: roadsAt(u, route.roadOn(u), track, villages),
        village: villages.find(village => village.from <= u && u <= village.to) }
    })
    for (let i = 0; i < columns; i++) {
      const sum = [0, 0, 0]
      for (const row of rows)
        for (let a = 0; a < samples; a++) {
          const color = groundColor(across[i * samples + a], row)
          for (let c = 0; c < 3; c++) sum[c] += color[c]
        }
      const at = (j * columns + i) * 4
      for (let c = 0; c < 3; c++) data[at + c] = Math.round(sum[c] / samples ** 2)
      data[at + 3] = 255
    }
  }
  const texture = new THREE.DataTexture(data, columns, lines)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.magFilter = THREE.NearestFilter
  texture.minFilter = THREE.LinearMipmapNearestFilter
  texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}
