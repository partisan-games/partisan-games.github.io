import { Vector3 } from 'three'

const point = new Vector3()
/** The ways out of a bone's middle in which its outermost vertices are looked for: the axes and between them. */
const ways = [-1, 0, 1].flatMap(x => [-1, 0, 1].flatMap(y => [-1, 0, 1].map(z => [x, y, z]))).filter(way => way.some(Boolean))
const outermost = new WeakMap()

/** The share of a vertex above which its second bone bends it too, as the skin of a knee or an elbow. */
const bent = .15

/**
 * The vertices of `geometry` that stand out of each of its bones, and of the skin each two of them bend, any of which
 * may lie lowest as the bones turn.
 */
function outermostOf(geometry) {
  const known = outermost.get(geometry)
  if (known) return known
  const { position, skinIndex, skinWeight } = geometry.attributes
  const bones = new Map()
  for (let i = 0; i < position.count; i++) {
    const bone = skinIndex ? [0, 1, 2, 3].map(k => [skinWeight.getComponent(i, k), skinIndex.getComponent(i, k)])
      .sort(([a], [b]) => b - a).filter(([weight], place) => !place || (place === 1 && weight > bent))
      .map(([, bone]) => bone).join() : ''
    if (!bones.has(bone)) bones.set(bone, ways.map(() => ({ reach: -Infinity, vertex: 0 })))
    point.fromBufferAttribute(position, i)
    for (const [w, best] of bones.get(bone).entries()) {
      const reach = point.x * ways[w][0] + point.y * ways[w][1] + point.z * ways[w][2]
      if (reach > best.reach) Object.assign(best, { reach, vertex: i })
    }
  }
  const vertices = [...new Set([...bones.values()].flatMap(best => best.map(({ vertex }) => vertex)))]
  outermost.set(geometry, vertices)
  return vertices
}

/**
 * How low `mesh` reaches as it is posed now, its world matrices up to date, in the space `toSpace` turns the world into:
 * within about a centimetre on the figures of the games, from a few hundred of its vertices, where
 * `Box3.setFromObject` weighs every one.
 */
export default function lowestPoint(mesh, toSpace) {
  let lowest = Infinity
  mesh.traverse(part => {
    const position = part.geometry?.attributes.position
    if (!position) return
    for (const i of outermostOf(part.geometry)) {
      if (part.isMesh) part.getVertexPosition(i, point)
      else point.fromBufferAttribute(position, i)
      lowest = Math.min(lowest, point.applyMatrix4(part.matrixWorld).applyMatrix4(toSpace).y)
    }
  })
  return lowest
}
