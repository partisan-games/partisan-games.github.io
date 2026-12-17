/**
 * Mixes `textures` into the ground `material` in one draw. `fragment` is GLSL in place of three's map step that changes
 * `diffuseColor`; it reads each texture as a sampler of its name, `vGround`, the world x and z of the point, `vSlope`,
 * how far its normal leans from up, and each of `attributes` (name: GLSL type) as `v` and the capitalised name. The
 * textures are freed with the material.
 */
export function groundLayers(material, { key, textures = {}, attributes = {}, fragment }) {
  const passed = Object.entries(attributes).map(([name, type]) => ({ name, type, as: `v${name[0].toUpperCase()}${name.slice(1)}` }))
  const varyings = ['varying vec2 vGround;', 'varying float vSlope;', ...passed.map(({ type, as }) => `varying ${type} ${as};`)]
  material.onBeforeCompile = shader => {
    for (const [name, value] of Object.entries(textures)) shader.uniforms[name] = { value }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', ['#include <common>', ...varyings, ...passed.map(({ name, type }) => `attribute ${type} ${name};`)].join('\n'))
      .replace('#include <begin_vertex>', ['#include <begin_vertex>', 'vGround = (modelMatrix * vec4(transformed, 1.)).xz;',
        'vSlope = 1. - normal.y;', ...passed.map(({ name, as }) => `${as} = ${name};`)].join('\n'))
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', ['#include <common>', ...varyings, ...Object.keys(textures).map(name => `uniform sampler2D ${name};`)].join('\n'))
      .replace('#include <map_fragment>', fragment)
  }
  material.customProgramCacheKey = () => key
  material.addEventListener('dispose', () => Object.values(textures).forEach(texture => texture.dispose()))
  return material
}
