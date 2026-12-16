import { Vector3 } from 'three'
import trackMotion from './trackMotion.js'
import wheelMotion from './wheelMotion.js'
import rodMotion from './rodMotion.js'
import * as partNames from '/core3d/assets/partNames.js'

/**
 * The belts of a pool model that has them pictured, scrolling as `body` drives: the model gives the length of a link
 * (`linkPitch` in the belt's extras), and the belt's own place gives the gauge.
 */
function poolTracks(mesh, readPose) {
  const belt = mesh.getObjectByName(partNames.tracks[0])
  if (!belt?.userData.linkPitch) return null
  belt.geometry.computeBoundingBox()
  const halfGauge = Math.abs(belt.geometry.boundingBox.getCenter(new Vector3()).x)
  return trackMotion(mesh, readPose, { linkPitch: belt.userData.linkPitch, halfGauge })
}

/**
 * What moves as a vehicle drives, by the poses `readPose` gives (`x`, `z`, `yaw`, and `dead`): the belts of a pool model
 * that has them pictured and the wheels of one that has them, both on a half-track, and the coupling rods of a
 * locomotive's wheels. Null when it has none.
 */
export function vehicleTravel(mesh, readPose) {
  const tracks = poolTracks(mesh, readPose)
  const motions = [tracks, wheelMotion(mesh, readPose, { halfGauge: tracks?.halfGauge }), rodMotion(mesh)].filter(Boolean)
  if (!motions.length) return null
  return {
    update: () => motions.forEach(motion => motion.update()),
    dispose: () => motions.forEach(motion => motion.dispose()),
  }
}
