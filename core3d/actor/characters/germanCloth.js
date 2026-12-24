import { Color, NearestFilter } from 'three'
import { outfitTexture } from './dressFighter.js'
import { pixelate } from '/core3d/assets/pixelArt.js'
import { takeOffGasCan, takeOffHelmet } from './germanHelmet.js'

export const germanClothMap = 'german-lowpoly/civilian/cloth-mask.webp'
const cloth = 'mat_0-1507eda0.jpg'
const textures = new Map(), dyed = new WeakMap(), originals = new WeakMap()

/** The same helmet-free body, recoloured without tinting its face, hands, boots or belt. */
export function germanClothDress({ coat = 0x4e4236, trousers = 0x3b3833, head = 0x2b2724 } = {}) {
  const key = [coat, trousers, head].join('|')
  function tint(worn) {
    const original = originals.get(worn) ?? worn
    if (original.name !== cloth) return original
    if (!dyed.has(original)) dyed.set(original, new Map())
    const choices = dyed.get(original)
    if (!choices.has(key)) {
      const material = original.clone()
      material.map = outfitTexture(germanClothMap, original.map, textures)
      pixelate(material.map)
      // Alpha stores categorical zones; averaging mip levels would create false clothing classes at their borders.
      material.map.minFilter = NearestFilter
      material.map.generateMipmaps = false
      const compile = original.onBeforeCompile, cacheKey = original.customProgramCacheKey()
      material.uniforms = {
        civilianCoat: { value: new Color(coat) }, civilianTrousers: { value: new Color(trousers) },
        civilianHead: { value: new Color(head) },
      }
      material.customProgramCacheKey = () => cacheKey + '|german-cloth-mask'
      material.onBeforeCompile = (shader, renderer) => {
        compile.call(material, shader, renderer)
        Object.assign(shader.uniforms, material.uniforms)
        shader.fragmentShader = /* glsl */ `
          uniform vec3 civilianCoat;
          uniform vec3 civilianTrousers;
          uniform vec3 civilianHead;
        ` + shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n')
          .replace('#include <color_fragment>', /* glsl */ `
            #ifdef USE_MAP
              float zone = texture2D(map, vMapUv).a * 255.0;
              vec3 dye = vec3(1.0);
              if (abs(zone - 85.0) < 1.0) dye = civilianCoat;
              if (abs(zone - 170.0) < 1.0) dye = civilianTrousers;
              if (abs(zone - 255.0) < 1.0) dye = civilianHead;
              diffuseColor.rgb *= dye;
              diffuseColor.a = opacity;
            #endif
            #include <color_fragment>
          `)
      }
      originals.set(material, original)
      choices.set(key, material)
    }
    return choices.get(key)
  }
  return mesh => {
    takeOffGasCan(mesh)
    takeOffHelmet(mesh)
    mesh.traverse(part => {
      if (!part.isMesh) return
      part.material = Array.isArray(part.material) ? part.material.map(tint) : tint(part.material)
    })
  }
}
