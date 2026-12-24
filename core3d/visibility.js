import * as THREE from 'three'

/**
 * Limits how far anyone sees in a 3D game to `metres`, as on a misty day: the fog of `color` thickens from `clear`
 * metres, by default half of it, and hides everything at it, the camera draws nothing beyond it, and the returned
 * `sees(from, to)` tells a fighter's controller that he sees no farther, so no one fires from the fog. A game that
 * wants it calls it once.
 */
export default function limitVisibility({ scene, camera, metres, clear = metres / 2, color }) {
  scene.fog = new THREE.Fog(color, clear, metres)
  camera.far = metres
  camera.updateProjectionMatrix()
  return (from, to) => Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z) <= metres
}
