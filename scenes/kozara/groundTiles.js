import { Group, Mesh } from 'three'
import { heightfield } from '/core3d/terrain/heightfield.js'
import { withElevation } from './groundMaterial.js'
import { meshStep } from './land.js'

/** The tiles a side of the land is cut in, so the camera draws only those in view, not the whole land each frame. */
export const tilesPerSide = 10

/** Where `count` squares are cut into `tiles` runs, as near equal as whole squares allow. */
const cuts = (count, tiles) => Array.from({ length: tiles + 1 }, (_, i) => Math.round(i * count / tiles))

/**
 * The ground of `land` in `material`, as tiles of the one grid of heights: each tile has the vertices, normals and map
 * coordinates the whole mesh had there, so the tiles meet without a seam.
 */
export default function groundTiles(land, material) {
  const step = land.cell * meshStep
  const columns = cuts((land.cols - 1) / meshStep, tilesPerSide), rows = cuts((land.rows - 1) / meshStep, tilesPerSide)
  const ground = new Group()
  for (let r = 0; r < tilesPerSide; r++)
    for (let c = 0; c < tilesPerSide; c++) {
      const segments = columns[c + 1] - columns[c], depthSegments = rows[r + 1] - rows[r]
      const centre = { x: -land.width / 2 + (columns[c] + segments / 2) * step,
        z: -land.depth / 2 + (rows[r] + depthSegments / 2) * step }
      const geometry = withElevation(heightfield({ width: segments * step, depth: depthSegments * step, segments,
        depthSegments, centre, height: land.heightAt, step }))
      const { position, uv } = geometry.attributes
      for (let i = 0; i < uv.count; i++)
        uv.setXY(i, .5 + position.getX(i) / land.width, .5 - position.getZ(i) / land.depth)
      const tile = new Mesh(geometry, material)
      tile.receiveShadow = true
      ground.add(tile)
    }
  return ground
}
