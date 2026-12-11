import { BoxGeometry, FrontSide, Group, Mesh, MeshLambertMaterial, PlaneGeometry, RingGeometry } from 'three'
import textBoard from '/core3d/geometry/textBoard.js'

/** How high above the ground the paving lies, so that the terrain's large triangles do not show through it. */
const lift = .08
/** The radius of a monument's plateau and the width of a path, in metres. */
const radius = 7, width = 2

const flat = color => new MeshLambertMaterial({ color, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
const paving = flat(0x9c9384)
const trodden = flat(0x8a7556)
const wood = new MeshLambertMaterial({ color: 0x4a3524 })

/** `geometry`, lying flat, laid over the ground point by point. */
function draped(geometry, groundAt) {
  const { position } = geometry.attributes
  for (let i = 0; i < position.count; i++) position.setY(i, groundAt(position.getX(i), position.getZ(i)) + lift)
  geometry.computeVertexNormals()
  return geometry
}

/** The paved round on which a monument or the entrance stands at `[x, z]`, following the slope it lies on. */
export function plateau([x, z], groundAt) {
  const geometry = new RingGeometry(0, radius, 32, 7).rotateX(-Math.PI / 2).translate(x, 0, z)
  return new Mesh(draped(geometry, groundAt), paving)
}

/** The trodden path from `[x, z]` to `[toX, toZ]`, a point each metre along it. */
export function path([x, z], [toX, toZ], groundAt) {
  const length = Math.hypot(toX - x, toZ - z)
  const geometry = new PlaneGeometry(width, length, 1, Math.ceil(length)).rotateX(-Math.PI / 2)
    .rotateY(Math.atan2(toX - x, toZ - z)).translate((x + toX) / 2, 0, (z + toZ) / 2)
  return new Mesh(draped(geometry, groundAt), trodden)
}

/**
 * A signpost on the edge of the plateau at `from`, its board pointing to `to` and reading `text` with the metres to
 * it, an arrow toward it on either face.
 */
export function signpost(text, from, to, groundAt) {
  const [dx, dz] = [to[0] - from[0], to[1] - from[1]], distance = Math.hypot(dx, dz)
  const label = `${text} ${Math.round(distance / 5) * 5} m`
  const along = [dx / distance, dz / distance]
  // on the rim, beside the path
  const x = from[0] + along[0] * (radius + 1) - along[1] * 1.5, z = from[1] + along[1] * (radius + 1) + along[0] * 1.5
  const length = 2.6, height = .45, top = 2.4
  const group = new Group()
  const post = new Mesh(new BoxGeometry(.1, top + .1, .1), wood)
  post.position.y = (top + .1) / 2
  group.add(post)
  // the right end of the front points to it, and so does the left end of the back
  for (const [turn, words] of [[0, `${label} →`], [Math.PI, `← ${label}`]]) {
    const board = textBoard(words, { width: length, height, side: FrontSide })
    board.position.set(length / 2, top - height / 2, 0)
    board.rotation.y = turn
    group.add(board)
  }
  group.position.set(x, groundAt(x, z), z)
  group.rotation.y = Math.atan2(-dz, dx)
  return group
}
