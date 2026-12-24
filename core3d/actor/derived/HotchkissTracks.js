import trackMotion from './trackMotion.js'
import wheelMotion from './wheelMotion.js'
import instanceTankWheels from './instanceTankWheels.js'

/** The Hotchkiss's links and gauge, in its model's metres. */
const belts = { linkPitch: .084, halfGauge: .77 }

/** The belts and prepared end wheels share the signed travel of each track, in the game and catalogue. */
export function hotchkissTrackMotion(mesh, readPose) {
  const tracks = trackMotion(mesh, readPose, belts)
  const wheels = wheelMotion(mesh, readPose, { halfGauge: tracks?.halfGauge })
  const instances = instanceTankWheels(mesh)
  return {
    halfGauge: tracks?.halfGauge,
    update() {
      tracks?.update()
      wheels?.update()
      instances?.update()
    },
    dispose() {
      instances?.dispose()
      wheels?.dispose()
      tracks?.dispose()
    },
  }
}

/** The original Hotchkiss faces +z; the character view and its cannon expect -z. */
export default function hotchkissTracks(mesh, body) {
  mesh.children[0]?.rotateY(Math.PI)
  return hotchkissTrackMotion(mesh, () => body)
}
