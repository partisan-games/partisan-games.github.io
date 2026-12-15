import { LinearFilter, LinearMipmapLinearFilter, MeshLambertMaterial, SRGBColorSpace } from 'three'
import { createTexture } from '/core3d/helpers.js'
import { patches } from './noise.js'

/** Grass collects in gentle hollows; the wheel tracks and steep limestone shoulders stay bare. */
export function grassCover(x, z, up, roadDistance) {
  const smooth = (a, b, value) => {
    const t = Math.max(0, Math.min(1, (value - a) / (b - a)))
    return t * t * (3 - 2 * t)
  }
  return smooth(.22, .56, patches(x + 430, z - 170, 48))
    * (1 - smooth(.12, .45, 1 - up)) * smooth(2.6, 5.2, roadDistance)
}

/** Existing grass and limestone pictures at two scales, in world metres so adjoining terrain tiles share them. */
export default function groundMaterial() {
  const [stone, grass] = ['rocks.jpg', 'grass.jpg'].map(file => {
    const texture = createTexture({ file: `terrain/${file}` })
    texture.colorSpace = SRGBColorSpace
    texture.magFilter = LinearFilter
    texture.minFilter = LinearMipmapLinearFilter
    texture.anisotropy = 8
    return texture
  })
  const material = new MeshLambertMaterial({ vertexColors: true })
  material.userData.stoneMap = stone
  material.onBeforeCompile = shader => {
    shader.uniforms.karstStone = { value: stone }
    shader.uniforms.karstGrass = { value: grass }
    shader.vertexShader = `attribute float grassCover;
      varying vec2 vKarstXZ;
      varying float vGrassCover;
      ${shader.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>
      vKarstXZ = (modelMatrix * vec4(position, 1.0)).xz;
      vGrassCover = grassCover;`)
    shader.fragmentShader = `uniform sampler2D karstStone;
      uniform sampler2D karstGrass;
      varying vec2 vKarstXZ;
      varying float vGrassCover;
      ${shader.fragmentShader}`.replace('#include <map_fragment>', `#include <map_fragment>
      vec2 broadUV = mat2(.8, -.6, .6, .8) * vKarstXZ / 13.0;
      vec3 fineStone = texture2D(karstStone, vKarstXZ / 3.5).rgb;
      vec3 broadStone = texture2D(karstStone, broadUV).rgb;
      vec3 stone = mix(fineStone, broadStone, .28);
      stone = mix(vec3(.73, .74, .70), stone, .46);
      vec3 grass = mix(texture2D(karstGrass, vKarstXZ / 3.0).rgb,
        texture2D(karstGrass, broadUV).rgb, .35);
      float grey = dot(grass, vec3(.2126, .7152, .0722));
      grass = mix(vec3(grey), grass, .65) * vec3(.88, .96, .76);
      diffuseColor.rgb *= mix(stone, grass, clamp(vGrassCover, 0.0, 1.0));`)
  }
  material.customProgramCacheKey = () => 'dalmatia-karst-rock-planes'
  material.addEventListener('dispose', () => {
    stone.dispose()
    grass.dispose()
  })
  return material
}
