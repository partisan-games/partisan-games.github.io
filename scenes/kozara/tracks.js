import { Matrix4, Quaternion, Vector3 } from 'three'
import { loadedModel } from '/core3d/assets/models.js'
import { instancedCopies } from '/core3d/assets/instancedCopies.js'
import { trackModel } from '/core3d/actor/buildings/Railway.js'
import { strip } from './strip.js'

/**
 * The rails on the railway's bed, as Ratweek lays them (owner): a piece of track every `piece` metres, in squares of
 * `tile` metres, of which only those within `shown` metres of the camera are drawn, as farther the rails are lost in
 * the bed and the whole line would cost some 270,000 triangles.
 */
export const tracks = { piece: 15.51, tile: 500, shown: 2500, over: .15 }

/**
 * Where the pieces of track lie from `start` to `end` on `land`: on top of the railway's bed, which is `strip.lift` over
 * the ground and drawn nearer than it is, so it would hide rails lower than it, and `over` more, as the bed is straight
 * between its points and the land is not; each turned along the line, as its model runs along z.
 */
export function trackPlacements(land, start, end) {
  const length = Math.hypot(end.x - start.x, end.z - start.z), yaw = Math.atan2(start.z - end.z, end.x - start.x)
  const turn = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw + Math.PI / 2), one = new Vector3(1, 1, 1)
  const placements = []
  for (let d = tracks.piece / 2; d < length; d += tracks.piece) {
    const x = start.x + (end.x - start.x) * d / length, z = start.z + (end.z - start.z) * d / length
    placements.push(new Matrix4().compose(new Vector3(x, land.heightAt(x, z) + strip.lift + tracks.over, z), turn, one))
  }
  return placements
}

const centre = new Vector3()

/** The track from `start` to `end`, its squares near `camera` drawn. */
export default class Tracks {
  constructor(land, start, end, camera) {
    this.mesh = instancedCopies(loadedModel(trackModel), trackPlacements(land, start, end),
      { tile: tracks.tile, castShadow: false, receiveShadow: true })
    this.camera = camera
    this.update()
  }

  update() {
    for (const batch of this.mesh.children)
      batch.visible = centre.copy(batch.boundingSphere.center).distanceTo(this.camera.position) < tracks.shown
  }
}
