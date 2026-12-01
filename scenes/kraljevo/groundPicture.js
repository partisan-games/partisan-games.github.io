import * as THREE from 'three'
import { createTexture } from '/core3d/helpers.js'

/** A picture of the ground, smooth and sharp also far off and at a slant, as the eye sees the ground from a tank. */
export default function groundPicture(file, repeat = 1) {
  const map = createTexture({ file, repeat })
  map.colorSpace = THREE.SRGBColorSpace
  map.magFilter = THREE.LinearFilter
  map.anisotropy = 8
  return map
}
