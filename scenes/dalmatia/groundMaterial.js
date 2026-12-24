import { MeshLambertMaterial } from 'three'
import { groundTexture } from '/core3d/helpers.js'
import { patches } from '/core/utils/noise.js'
import { groundLayers } from '/core3d/terrain/groundLayers.js'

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
export default function groundMaterial(source) {
  const stone = source?.userData.stoneMap.clone() ?? groundTexture({ file: 'pixel-art/terrain/rocks.webp' })
  const grass = source?.userData.grassMap.clone() ?? groundTexture({ file: 'terrain/grass.webp' })
  const material = new MeshLambertMaterial({ vertexColors: true })
  material.userData.stoneMap = stone
  material.userData.grassMap = grass
  return groundLayers(material, {
    key: 'dalmatia-karst-rock-planes',
    textures: { karstStone: stone, karstGrass: grass },
    attributes: { grassCover: 'float' },
    fragment: `
      vec2 broadUV = mat2(.8, -.6, .6, .8) * vGround / 13.0;
      vec3 fineStone = texture2D(karstStone, vGround / 3.5).rgb;
      vec3 broadStone = texture2D(karstStone, broadUV).rgb;
      vec3 stone = mix(fineStone, broadStone, .28);
      stone = mix(vec3(.73, .74, .70), stone, .46);
      vec3 grass = mix(texture2D(karstGrass, vGround / 3.0).rgb,
        texture2D(karstGrass, broadUV).rgb, .35);
      float grey = dot(grass, vec3(.2126, .7152, .0722));
      grass = mix(vec3(grey), grass, .65) * vec3(.88, .96, .76);
      diffuseColor.rgb *= mix(stone, grass, clamp(vGrassCover, 0.0, 1.0));`,
  })
}
