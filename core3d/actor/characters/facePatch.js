import { ShaderChunk, SRGBColorSpace, TextureLoader, Vector4 } from 'three'
import { assets } from '/config.js'
import { pixelate } from '/core3d/assets/pixelArt.js'

const textures = new Map(), painted = new WeakMap(), originals = new WeakMap()
const textureOf = file => {
  if (!textures.has(file)) {
    const texture = new TextureLoader().load(assets.models + 'character/soldier/' + file)
    texture.colorSpace = SRGBColorSpace
    textures.set(file, pixelate(texture))
  }
  return textures.get(file)
}

/** A small face image over a rectangle of the existing atlas. Coordinates use the image's top-left origin. */
export default function facePatch({ file, materials, rect, atlas = 512, headPlane = [0, 0, 0, 1] }) {
  const bounds = new Vector4(rect[0] / atlas, rect[1] / atlas, rect[2] / atlas, rect[3] / atlas)
  const plane = new Vector4(...headPlane)
  const key = file + '|' + rect.join(',') + '|' + atlas + '|' + headPlane.join(',')
  const materialOf = worn => {
    const source = originals.get(worn) ?? worn
    if (!materials.includes(source.name)) return worn
    if (!painted.has(source)) painted.set(source, new Map())
    const faces = painted.get(source)
    if (!faces.has(key)) {
      const material = source.clone()
      const compile = source.onBeforeCompile, program = source.customProgramCacheKey()
      material.uniforms = { ...source.uniforms, partisanFace: { value: textureOf(file) },
        partisanFaceRect: { value: bounds }, partisanFacePlane: { value: plane } }
      material.customProgramCacheKey = () => program + '|partisan-face-patch'
      material.onBeforeCompile = (shader, renderer) => {
        compile.call(material, shader, renderer)
        shader.uniforms.partisanFace = material.uniforms.partisanFace
        shader.uniforms.partisanFaceRect = material.uniforms.partisanFaceRect
        shader.uniforms.partisanFacePlane = material.uniforms.partisanFacePlane
        shader.vertexShader = 'uniform vec4 partisanFacePlane;\nvarying float vPartisanFaceLevel;\n'
          + shader.vertexShader.replace('#include <begin_vertex>',
            '#include <begin_vertex>\nvPartisanFaceLevel = dot(vec4(position, 1.0), partisanFacePlane);')
        shader.fragmentShader = 'uniform sampler2D partisanFace;\nuniform vec4 partisanFaceRect;\nvarying float vPartisanFaceLevel;\n'
          + shader.fragmentShader.replace('#include <map_fragment>', ShaderChunk.map_fragment)
            .replace('diffuseColor *= sampledDiffuseColor;', /* glsl */ `
              vec2 atlasUv = fract(vMapUv);
              vec2 faceUv = (vec2(atlasUv.x, 1.0 - atlasUv.y) - partisanFaceRect.xy) / partisanFaceRect.zw;
              if (vPartisanFaceLevel > 0.0 && all(greaterThanEqual(faceUv, vec2(0.0))) && all(lessThan(faceUv, vec2(1.0)))) {
                vec4 faceSkin = texture2D(partisanFace, vec2(faceUv.x, 1.0 - faceUv.y));
                sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, faceSkin.rgb, faceSkin.a);
              }
              diffuseColor *= sampledDiffuseColor;
            `)
      }
      material.userData.facePatch = file
      originals.set(material, source)
      faces.set(key, material)
    }
    return faces.get(key)
  }
  return mesh => mesh.traverse(part => {
    if (!part.isSkinnedMesh) return
    part.material = Array.isArray(part.material) ? part.material.map(materialOf) : materialOf(part.material)
  })
}
