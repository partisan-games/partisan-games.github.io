import { MeshLambertMaterial } from 'three'
import { groundTexture } from '/core3d/helpers.js'
import { groundLayers } from '/core3d/terrain/groundLayers.js'

/** Grass, worn earth and exposed stone share the terrain mesh; its slope reveals the cuts. */
export default function forestFloor(map) {
  const material = new MeshLambertMaterial({ map, color: 0xc9cfb4 })
  const soil = groundTexture({ file: 'terrain/dirt.webp', anisotropy: 4 })
  const stone = groundTexture({ file: 'pixel-art/terrain/rocks.webp', anisotropy: 4 })
  return groundLayers(material, {
    key: 'ostrelj-forest-floor',
    textures: { soilMap: soil, stoneMap: stone },
    fragment: `
      vec4 grass = texture2D(map, vMapUv);
      vec4 earth = texture2D(soilMap, vGround / 5.) * vec4(.85, .87, .91, 1.);
      vec4 stone = texture2D(stoneMap, vGround / 4.) * vec4(.9, .88, 1., 1.);
      float patches = sin(vGround.x * .21 + sin(vGround.y * .17)) * .3
        + cos(vGround.y * .27 - vGround.x * .13) * .25 + .5;
      float steep = smoothstep(.08, .3, vSlope);
      float trackside = 1. - smoothstep(2.8, 5.5, abs(vGround.x));
      vec4 floorColor = mix(grass, earth, smoothstep(.3, .85, patches) * .55);
      diffuseColor *= mix(floorColor, stone, max(steep * .9, trackside * .75));`,
  })
}
