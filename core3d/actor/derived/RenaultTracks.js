import { DataTexture, MathUtils, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, Vector3 } from 'three'
import { pixelate } from '/core3d/assets/pixelArt.js'
import * as partNames from '/core3d/assets/partNames.js'

// The two continuous belts in the Renault's hull (scripts/renault-ft-glb.mjs). Wheels and suspension keep their original UVs.
const tracks = [
  { start: 492, count: 270, across: [-86.72, -52.51], side: -1 },
  { start: 1314, count: 270, across: [55.14, 89.35], side: 1 },
]
// The outer loop, in the mesh's local y/z plane, begins along the lower run.
const loop = [
  [-77.03, -73.97], [-77.03, 127.82], [-63.77, 176.85], [-48.90, 204.48], [-27.50, 217.16],
  [-1.50, 218.96], [28, 199.82], [40.01, 162.43], [40.33, 120.31],
  [6.26, -130.92], [-12.15, -150.91], [-39.97, -151.91], [-62.26, -129.86],
]
const links = 40

// Its colours seen without its pictures, in sRGB, as the standard of a vehicle so seen (docs/OBRADA-3D.md): the hull the
// French dark green the FT kept in Yugoslav service, of which no value survives, so an approximation by the dark greens
// of its time model makers paint (HUNGARIAN_GREEN, RLM_71 in scripts/paint-vehicles.py), as it looks from afar
// (from_afar there); the belts the bare steel of tracks (TRACK there) and the wheels and suspension, the dark steel half
// of its picture, a shade lighter (ROAD_WHEEL).
const hullColour = [.28, .31, .21].map(c => c + .07 * (1 - c))
const trackColour = [.23, .21, .19]
const runningGearColour = trackColour.map(c => 1.35 * c)

/**
 * A matt paint of `material`'s picture, as the materials of the other tanks (the Hotchkiss's), not its loader's dull
 * Lambert: rough and not metal, the treads a little metal; and its colour seen without the picture.
 */
const matt = (material, bare, { map = material.map, roughness = .9, metalness = 0 } = {}) => new MeshStandardMaterial({
  name: material.name, map, side: material.side, roughness, metalness, userData: { bare },
})
let perimeter = 0
const segments = loop.map(([y, z], index) => {
  const [endY, endZ] = loop[(index + 1) % loop.length]
  const dy = endY - y, dz = endZ - z, length = Math.hypot(dy, dz)
  const segment = { y, z, dy, dz, length, start: perimeter }
  perimeter += length
  return segment
})

function alongBelt(y, z) {
  let nearest = Infinity, distance = 0
  for (const segment of segments) {
    const { dy, dz, length, start } = segment
    const t = MathUtils.clamp(((y - segment.y) * dy + (z - segment.z) * dz) / length ** 2, 0, 1)
    const gap = (y - segment.y - t * dy) ** 2 + (z - segment.z - t * dz) ** 2
    if (gap < nearest) {
      nearest = gap
      distance = start + t * length
    }
  }
  return distance * links / perimeter
}

/** Whether the triangle from vertex `i` takes the right, steel half of the picture, as the wheels and suspension do. */
const steelAt = (uv, i) => uv.getX(i) + uv.getX(i + 1) + uv.getX(i + 2) >= 1.5

/** `source` drawn green and steel as its picture halves are, by materials 0 and 1, as the turret and gun. */
function paintedGeometry(source) {
  const geometry = source.clone()
  const { position, uv } = geometry.attributes
  const halves = [[], []]
  for (let i = 0; i < position.count; i += 3) halves[+steelAt(uv, i)].push(i, i + 1, i + 2)
  geometry.clearGroups()
  geometry.setIndex(halves.flat())
  geometry.addGroup(0, halves[0].length, 0)
  geometry.addGroup(halves[0].length, halves[1].length, 1)
  return geometry
}

function beltGeometry(source) {
  const geometry = source.clone()
  const { position, uv } = geometry.attributes
  const body = [], belts = [[], []], runningGear = []
  for (let i = 0; i < position.count; i += 3) {
    const belt = tracks.findIndex(({ start, count }) => i >= start && i < start + count)
    if (belt < 0) {
      ;(steelAt(uv, i) ? runningGear : body).push(i, i + 1, i + 2)
      continue
    }
    const [left, right] = tracks[belt].across
    const points = [i, i + 1, i + 2]
    const along = points.map(vertex => alongBelt(position.getY(vertex), position.getZ(vertex)))
    const crossesSeam = Math.max(...along) - Math.min(...along) > links / 2
    for (let k = 0; k < points.length; k++) {
      const vertex = points[k]
      const u = crossesSeam && along[k] < links / 2 ? along[k] + links : along[k]
      uv.setXY(vertex, u, MathUtils.clamp((position.getX(vertex) - left) / (right - left), 0, 1))
    }
    belts[belt].push(...points)
  }
  geometry.clearGroups()
  geometry.setIndex([...body, ...belts.flat(), ...runningGear])
  geometry.addGroup(0, body.length, 0)
  geometry.addGroup(body.length, belts[0].length, 1)
  geometry.addGroup(body.length + belts[0].length, belts[1].length, 2)
  geometry.addGroup(body.length + belts[0].length + belts[1].length, runningGear.length, 3)
  return geometry
}

// A dark steel link with its seam and the raised pad, repeated along the belt.
const tile = new Uint8Array(16 * 8 * 4)
for (let v = 0; v < 8; v++) for (let u = 0; u < 16; u++) {
  const level = u < 2 ? 28 : u < 4 ? 70 : u < 12 && v > 0 && v < 7 ? 56 : 44
  tile.set([level, level - 2, level - 5, 255], (v * 16 + u) * 4)
}

export default function renaultTracks(mesh, body) {
  const part = mesh.getObjectByName('GUN_FT17P_LP')
  if (!part?.isMesh || part.geometry.attributes.position.count !== 2214) return null
  const geometry = beltGeometry(part.geometry)
  const armor = matt(part.material, hullColour)
  const runningGear = matt(part.material, runningGearColour)
  const materials = tracks.map(() => {
    const map = new DataTexture(tile, 16, 8)
    map.colorSpace = SRGBColorSpace
    map.wrapS = RepeatWrapping
    pixelate(map)
    map.generateMipmaps = true
    map.needsUpdate = true
    return matt(armor, trackColour, { map, roughness: .86, metalness: .17 })
  })
  part.geometry = geometry
  part.material = [armor, ...materials, runningGear]
  const turning = [partNames.turret, partNames.gun].map(name => mesh.getObjectByName(name)).filter(piece => piece?.isMesh)
  const turningGeometries = turning.map(piece => {
    piece.geometry = paintedGeometry(piece.geometry)
    piece.material = [armor, runningGear]
    return piece.geometry
  })
  part.updateWorldMatrix(true, false)
  const worldScale = part.getWorldScale(new Vector3()).x
  const linkLength = perimeter * worldScale / links
  const halfWidth = 70.5 * worldScale
  const ahead = new Vector3(0, 0, 1).transformDirection(part.matrixWorld)
  const across = new Vector3(1, 0, 0).transformDirection(part.matrixWorld)
  const forwardSign = Math.sign(ahead.x * Math.cos(body.yaw) - ahead.z * Math.sin(body.yaw))
  const leftSign = Math.sign(-across.x * Math.sin(body.yaw) - across.z * Math.cos(body.yaw))
  let { x, z, yaw } = body
  return {
    update() {
      const turn = Math.atan2(Math.sin(body.yaw - yaw), Math.cos(body.yaw - yaw))
      const heading = yaw + turn / 2
      const ahead = (body.x - x) * Math.cos(heading) - (body.z - z) * Math.sin(heading)
      ;({ x, z, yaw } = body)
      if (body.dead || Math.abs(ahead) + Math.abs(turn) < 1e-7) return
      materials.forEach(({ map }, index) => {
        const distance = ahead - leftSign * tracks[index].side * turn * halfWidth
        map.offset.x = MathUtils.euclideanModulo(map.offset.x + forwardSign * distance / linkLength, 1)
      })
    },
    dispose() {
      geometry.dispose()
      for (const each of turningGeometries) each.dispose()
      for (const material of materials) {
        material.map.dispose()
        material.dispose()
      }
      armor.dispose()
      runningGear.dispose()
    },
  }
}
