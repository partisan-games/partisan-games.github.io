import { Color, ShaderChunk, SRGBColorSpace } from 'three'

const made = new WeakMap()
// Existing atlas colours; the same stars and red tabs, projected in the cloth's bind coordinates instead of its stretched UVs.
const colour = (r, g, b) => new Color().setRGB(r / 255, g / 255, b / 255, SRGBColorSpace).toArray().map(n => n.toFixed(8)).join(',')
const red = colour(160, 36, 36), white = colour(232, 232, 224)
const corners = Array.from({ length: 10 }, (_, i) => {
  const angle = Math.PI / 2 + i * Math.PI / 5, radius = i % 2 ? .42 : 1
  return [Math.cos(angle) * radius, Math.sin(angle) * radius].map(n => n.toFixed(8)).join(',')
})
const edges = corners.map((point, i) => `
  a = vec2(${point}); b = vec2(${corners[(i + 1) % 10]});
  if ((a.y > p.y) != (b.y > p.y)) {
    if (p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) inside = !inside;
  }`).join('')

function materialOf(cloth) {
  if (cloth.userData.italianCollar) return cloth
  if (!made.has(cloth)) {
    const material = cloth.clone(), compile = cloth.onBeforeCompile, key = cloth.customProgramCacheKey()
    material.userData.italianCollar = true
    material.customProgramCacheKey = () => key + '|italian-collar-planar'
    material.onBeforeCompile = (shader, renderer) => {
      compile.call(material, shader, renderer)
      shader.vertexShader = 'varying vec3 vItalianCloth;\n' + shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nvItalianCloth = position;')
      shader.fragmentShader = `varying vec3 vItalianCloth;
        bool italianStar(vec2 p) {
          bool inside = false;
          vec2 a, b;
          ${edges}
          return inside;
        }\n` + shader.fragmentShader.replace('#include <map_fragment>', ShaderChunk.map_fragment)
        .replace('diffuseColor *= sampledDiffuseColor;', `
          vec2 collarPixel = vec2(fract(vMapUv.x), 1.0 - fract(vMapUv.y)) * 256.0;
          bool collar = vItalianCloth.z > 1.39 && vItalianCloth.z < 1.49 && vItalianCloth.y < 0.03
            && collarPixel.y > 64.0 && collarPixel.y < 77.0
            && ((collarPixel.x > 21.0 && collarPixel.x < 30.0) || (collarPixel.x > 36.0 && collarPixel.x < 45.0));
          if (collar) {
            if (min(min(sampledDiffuseColor.r, sampledDiffuseColor.g), sampledDiffuseColor.b) > 0.65)
              sampledDiffuseColor.rgb = vec3(${red});
          }
          bool collarCloth = vItalianCloth.z > 1.39 && vItalianCloth.z < 1.49 && vItalianCloth.y < 0.03
            && collarPixel.y > 61.0 && collarPixel.y < 79.0 && collarPixel.x > 20.0 && collarPixel.x < 46.0;
          if (collarCloth) {
            float side = vItalianCloth.x > 0.015 ? 1.0 : -1.0;
            vec3 middle = side > 0.0 ? vec3(0.07918407, -0.02719004, 1.43833293) : vec3(-0.04482830, -0.02916970, 1.43749314);
            vec3 delta = vItalianCloth - middle;
            vec3 across = normalize(vec3(0.65, side * 0.48, 0.0));
            vec3 up = normalize(cross(normalize(vec3(side * 0.48, -0.65, 0.59)), across));
            if (italianStar(vec2(dot(delta, across), dot(delta, up)) / 0.009)) sampledDiffuseColor.rgb = vec3(${white});
          }
          diffuseColor *= sampledDiffuseColor;
        `)
    }
    made.set(cloth, material)
  }
  return made.get(cloth)
}

/** An Italian uniform helper: shared geometry, rig, atlas and German materials stay untouched. */
export default function italianCollar(figure) {
  figure.traverse(part => {
    if (!part.isSkinnedMesh) return
    const dress = material => material.name === 'mat_0-1507eda0.jpg' ? materialOf(material) : material
    part.material = Array.isArray(part.material) ? part.material.map(dress) : dress(part.material)
  })
}
