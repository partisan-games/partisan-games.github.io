import { LinearFilter, LinearMipmapLinearFilter, MeshLambertMaterial, SRGBColorSpace } from 'three'
import { createTexture } from '/core3d/helpers.js'

/** Existing ground pictures stay smooth close up and legible along the railway. */
export function surfaceTexture(options) {
  const map = createTexture(options)
  map.colorSpace = SRGBColorSpace
  map.magFilter = LinearFilter
  map.minFilter = LinearMipmapLinearFilter
  map.anisotropy = 4
  return map
}

/** Grass, worn earth and exposed stone share the terrain mesh; its slope reveals the cuts. */
export default function forestFloor(map) {
  const material = new MeshLambertMaterial({ map, color: 0xc9cfb4 })
  const soil = surfaceTexture({ file: 'terrain/dirt.jpg' })
  const stone = surfaceTexture({ file: 'terrain/rocks.jpg' })
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, { soilMap: { value: soil }, stoneMap: { value: stone } })
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vGround;\nvarying float vSlope;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vGround = (modelMatrix * vec4(transformed, 1.)).xz;
        vSlope = 1. - normal.y;`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec2 vGround;
        varying float vSlope;
        uniform sampler2D soilMap;
        uniform sampler2D stoneMap;`)
      .replace('#include <map_fragment>', `
        vec4 grass = texture2D(map, vMapUv);
        vec4 earth = texture2D(soilMap, vGround / 5.) * vec4(.85, .87, .91, 1.);
        vec4 stone = texture2D(stoneMap, vGround / 4.) * vec4(.9, .88, 1., 1.);
        float patches = sin(vGround.x * .21 + sin(vGround.y * .17)) * .3
          + cos(vGround.y * .27 - vGround.x * .13) * .25 + .5;
        float steep = smoothstep(.08, .3, vSlope);
        float trackside = 1. - smoothstep(2.8, 5.5, abs(vGround.x));
        vec4 floorColor = mix(grass, earth, smoothstep(.3, .85, patches) * .55);
        diffuseColor *= mix(floorColor, stone, max(steep * .9, trackside * .75));`)
  }
  material.customProgramCacheKey = () => 'ostrelj-forest-floor'
  material.addEventListener('dispose', () => {
    soil.dispose()
    stone.dispose()
  })
  return material
}
