import { Box3, Matrix3, Matrix4, NearestFilter, SRGBColorSpace, TextureLoader, Vector3 } from 'three'
import { assets } from '/config.js'
import { isMarking } from '/core3d/markings.js'

/** The drawn cold wreck of a plane: four views in one picture, as `wreck-art.json` beside it lays them out. */
export const wreckArtFile = 'aircraft/condition/wreck-overlay.webp'

let art

function wreckArt() {
  if (!art) {
    art = new TextureLoader().load(assets.models + wreckArtFile)
    art.colorSpace = SRGBColorSpace
    art.magFilter = NearestFilter
  }
  return art
}

const varyings = 'varying vec3 vWreckPoint;\nvarying vec3 vWreckNormal;\n'

// p runs over the plane's bounds from 0 to 1: x from the left wing tip, y from below, z from the nose. Each view's
// quarter of the picture is counted from its top left corner, the picture's top first, as the art is drawn: from
// above and below nose up, the sides nose left.
const wreckColor = /* glsl */ `
  vec4 wreckView(vec2 corner, vec2 point) {
    const float inset = 2.5 / 512.0;
    vec2 at = corner + mix(vec2(inset), vec2(0.5 - inset), clamp(point, 0.0, 1.0));
    return texture2D(wreckArt, vec2(at.x, 1.0 - at.y));
  }
  vec4 wreckSurface() {
    vec3 p = vWreckPoint, n = normalize(vWreckNormal);
    vec4 plan = n.y > 0.0 ? wreckView(vec2(0.0), p.xz) : wreckView(vec2(0.5, 0.0), vec2(1.0 - p.x, p.z));
    vec4 side = wreckView(vec2(n.x < 0.0 ? 0.0 : 0.5, 0.5), vec2(p.z, 1.0 - p.y));
    vec2 weight = pow(abs(n.yx), vec2(4.0));
    weight /= max(weight.x + weight.y + pow(abs(n.z), 4.0), 0.001);
    return vec4(plan.rgb * plan.a * weight.x + side.rgb * side.a * weight.y, plan.a * weight.x + side.a * weight.y);
  }
`

/** `material`, one plane's own copy, with the wreck drawn over its colours by the art's alpha; its alpha stays its own. */
function paintedWreck(material, projection, turn) {
  const painted = material.clone()
  painted.customProgramCacheKey = () => 'aircraft-wreck'
  painted.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, {
      wreckProjection: { value: projection }, wreckTurn: { value: turn }, wreckArt: { value: wreckArt() },
    })
    shader.vertexShader = 'uniform mat4 wreckProjection;\nuniform mat3 wreckTurn;\n' + varyings
      + shader.vertexShader.replace('#include <begin_vertex>', /* glsl */ `
        #include <begin_vertex>
        vWreckPoint = (wreckProjection * vec4(position, 1.0)).xyz;
        vWreckNormal = wreckTurn * normal;
      `)
    shader.fragmentShader = 'uniform sampler2D wreckArt;\n' + varyings + wreckColor
      + shader.fragmentShader.replace('#include <map_fragment>', /* glsl */ `
        #include <map_fragment>
        vec4 wreck = wreckSurface();
        diffuseColor.rgb = diffuseColor.rgb * (1.0 - wreck.a) + wreck.rgb;
      `)
  }
  return painted
}

/**
 * The drawn cold wreck on one plane's `mesh`, which `show` lays over its surfaces and `hide` takes off, giving back
 * its own materials; the model it was cloned from, and its other copies, keep theirs. `frame` turns the mesh's own
 * axes to the art's: span along x, up along y and nose toward -z, as most models stand. Its markings stay clean.
 */
export default function wreckPaint(mesh, frame = new Matrix4()) {
  let parts
  function paint() {
    mesh.updateWorldMatrix(true, true)
    const inverse = mesh.matrixWorld.clone().invert()
    const bounds = new Box3()
    parts = []
    mesh.traverse(part => {
      if (!part.isMesh || isMarking(part)) return
      part.geometry.computeBoundingBox()
      const local = frame.clone().multiply(inverse).multiply(part.matrixWorld)
      bounds.union(part.geometry.boundingBox.clone().applyMatrix4(local))
      parts.push({ part, local, original: part.material })
    })
    const size = bounds.getSize(new Vector3()).max(new Vector3(1e-6, 1e-6, 1e-6))
    const fit = new Matrix4().makeScale(1 / size.x, 1 / size.y, 1 / size.z)
      .multiply(new Matrix4().makeTranslation(-bounds.min.x, -bounds.min.y, -bounds.min.z))
    for (const item of parts) {
      const projection = fit.clone().multiply(item.local)
      const turn = new Matrix3().getNormalMatrix(item.local)
      item.painted = [item.original].flat().map(material => paintedWreck(material, projection, turn))
    }
  }
  return {
    show() {
      if (!parts) paint()
      for (const { part, original, painted } of parts) part.material = Array.isArray(original) ? painted : painted[0]
    },
    hide() {
      for (const { part, original } of parts ?? []) part.material = original
    },
    dispose() {
      this.hide()
      for (const { painted } of parts ?? []) painted.forEach(material => material.dispose())
      parts = undefined
    },
  }
}
