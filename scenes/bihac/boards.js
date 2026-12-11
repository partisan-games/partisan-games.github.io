import { BoxGeometry, FrontSide, Group, Mesh, MeshLambertMaterial } from 'three'
import textBoard from '/core3d/geometry/textBoard.js'

const post = new MeshLambertMaterial({ color: 0x4a3524 })

/** A board with `text` on both faces, on two posts, its top a head above a man. */
export function signpost(text) {
  const width = 2.4, height = .6, top = 2.6
  const group = new Group()
  for (const turn of [0, Math.PI]) {
    const board = textBoard(text, { width, height, side: FrontSide })
    board.position.y = top - height / 2
    board.rotation.y = turn
    group.add(board)
  }
  for (const x of [-width / 2, width / 2]) {
    const leg = new Mesh(new BoxGeometry(.08, top, .08), post)
    leg.position.set(x, top / 2, 0)
    group.add(leg)
  }
  return group
}
