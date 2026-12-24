import { Color, ShaderChunk } from 'three'
import { outfitTexture } from './dressFighter.js'
import { pixelate } from '/core3d/assets/pixelArt.js'
import { workerSlots } from '/core3d/actor/derived/ww2/ResistanceFighter.js'

/** Shared cloth and unchanged leather. A=128 keeps RGB, A=255 dyes the neutral fabric. */
export const workerClothMaps = {
  [workerSlots.shirt]: 'resistance-fighter/common-clothes/shirt-mask.webp',
  [workerSlots.trousers]: 'resistance-fighter/common-clothes/trousers-mask.webp',
}
const textures = new Map()
const dyed = new WeakMap()
const originals = new WeakMap()

/** Existing outfits keep their colours while sharing the same two cloth pictures. */
export const workerClothTones = {
  plava: { shirt: '#61676e', trousers: '#5b5130' },
  smedja: { shirt: '#a18b65', trousers: '#626351' },
  teget: { shirt: '#3e4a5c', trousers: '#6a5a45' },
  ciglasti: { shirt: '#7a4334', trousers: '#7e7d78' },
  zelenkasti: { shirt: '#5c6147', trousers: '#6e5a44' },
}

/** Two shared pictures, with a separate dye uniform per material; faces and equipment keep their own pictures. */
export function workerClothDress({ shirt = '#61676e', trousers = '#5b5130' } = {}) {
  const colors = { [workerSlots.shirt]: shirt, [workerSlots.trousers]: trousers }
  const tint = worn => {
    const original = originals.get(worn) ?? worn
    const color = colors[original.name]
    if (color === undefined) return original
    if (!dyed.has(original)) dyed.set(original, new Map())
    const choices = dyed.get(original)
    if (!choices.has(color)) {
      const material = original.clone()
      material.map = outfitTexture(workerClothMaps[original.name], original.map, textures)
      pixelate(material.map)
      const compile = original.onBeforeCompile, key = original.customProgramCacheKey()
      material.uniforms = { workerClothTint: { value: new Color(color) } }
      material.customProgramCacheKey = () => key + '|worker-cloth-mask'
      material.onBeforeCompile = (shader, renderer) => {
        compile.call(material, shader, renderer)
        shader.uniforms.workerClothTint = material.uniforms.workerClothTint
        shader.fragmentShader = 'uniform vec3 workerClothTint;\n' + shader.fragmentShader.replace('#include <map_fragment>',
          ShaderChunk.map_fragment.replace('diffuseColor *= sampledDiffuseColor;', /* glsl */ `
            float workerMask = clamp((sampledDiffuseColor.a * 255.0 - 128.0) / 127.0, 0.0, 1.0);
            sampledDiffuseColor.rgb *= mix(vec3(1.0), workerClothTint, workerMask);
            sampledDiffuseColor.a = 1.0;
            diffuseColor *= sampledDiffuseColor;
          `))
      }
      material.userData.workerClothMask = true
      originals.set(material, original)
      choices.set(color, material)
    }
    return choices.get(color)
  }
  return mesh => {
    mesh.traverse(part => {
      if (!part.isMesh) return
      part.material = Array.isArray(part.material) ? part.material.map(tint) : tint(part.material)
    })
  }
}
