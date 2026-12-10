import trackMotion from './trackMotion.js'

/** The Hotchkiss's links and gauge, in its model's metres. */
const belts = { linkPitch: .084, halfGauge: .77 }

/** Scroll the Hotchkiss's belts between two observed chassis poses. */
export const hotchkissTrackMotion = (mesh, readPose) => trackMotion(mesh, readPose, belts)

/** The original Hotchkiss faces +z; the character view and its cannon expect -z. */
export default function hotchkissTracks(mesh, body) {
  mesh.children[0]?.rotateY(Math.PI)
  return hotchkissTrackMotion(mesh, () => body)
}
