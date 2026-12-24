import { ShaderChunk, SRGBColorSpace, TextureLoader } from 'three'
import { assets } from '/config.js'
import { pixelate } from '/core3d/assets/pixelArt.js'
import { holding, degree } from './partisanFigure.js'
import { rifle } from '/core3d/actor/weaponModels.js'
import { description as rifleman, models as riflemanModels, meshModel as riflemanModel } from './GermanSoldier.js'
import uniformDress from '/core3d/actor/characters/uniformDress.js'
import soldierDress from '/core3d/actor/characters/soldierDress.js'
import { withGrenades } from '/core3d/actor/characters/armedWith.js'
import { motionHips } from '/core3d/loaders.js'

/**
 * A simple German rifleman of some seven hundred triangles, his helmet, belt and gas-mask can on him, rigged in
 * Mixamo (owner, 2026-12-02): the German rifleman's clips and rifle on his own model. Every look of his dresses him in a
 * picture of its own, so the model's own is not loaded.
 */
// his hips stand lower than those of the rig the shared clips were made for, so they are fitted to him (`motionHips`),
// or he floats half a metre above the ground
export const meshModel = { ...riflemanModel, file: 'german-lowpoly/model.fbx', forearmTwist: .5, ownPictures: false,
  motionHips }

/** What to load; a game awaits requestModels(models) before it creates one of these. */
const { models: heldModels, description: held } = holding({
  models: riflemanModels.map(model => model === riflemanModel ? meshModel : model),
  description: { ...rifleman, model: meshModel },
// his Kar98k moved in his hands as the owner set it in the catalogue (owner, 2026-12-20)
}, [[rifle, { along: -.045, aside: .004, yaw: -2 * degree }]])
export const models = heldModels

/** The material of his whole picture: his cloth, face and gear are one picture. */
const cloth = 'mat_0-1507eda0.jpg'
/** His whole picture, of the `folder` of his. */
const picture = folder => ({ [cloth]: `german-lowpoly/${folder}/uniform.webp` })

/**
 * The badges of the army on his feldgrau tunic (owner, 2026-12-03), each at its place, a unit's own coming with the level
 * that needs it: the eagle on his right breast, above the pocket, the double braids on both points of his collar; and
 * the place of a unit's own, of none of the army's, on his right sleeve, above his elbow; as measured on his model.
 */
const insignia = [
  { place: 'breast', picture: 'insignia/heer-breast-eagle.webp', on: [cloth],
    at: [-.09, -.06, 1.355], facing: [-.14, -.93, .31], up: [0, 0, 1], width: .085, height: .05, depth: .03 },
  { place: 'rightCollar', picture: 'insignia/heer-collar-litzen.webp', on: [cloth],
    at: [-.048, -.024, 1.44], facing: [-.48, -.64, .6], up: [0, 0, 1], width: .04, height: .025, depth: .02 },
  { place: 'leftCollar', picture: 'insignia/heer-collar-litzen.webp', on: [cloth],
    at: [.078, -.024, 1.443], facing: [.48, -.65, .59], up: [0, 0, 1], width: .04, height: .025, depth: .02 },
  { place: 'sleeve', on: [cloth],
    at: [-.241, .05, 1.336], facing: [-.7, .05, .72], up: [.71, 0, .7], width: .06, height: .08, depth: .03 },
]

/**
 * His other faces, each a picture of the rectangle `faceRect` of his atlas, transparent where it keeps the atlas: the
 * same in every one of his whole pictures, so a face is loaded once and not with a whole atlas of its own.
 */
export const faces = {
  young: 'faces/young-1943.webp', angular: 'faces/angular.webp', narrow: 'faces/narrow.webp', older: 'faces/older.webp',
}
const faceRect = { x: 73, y: 19, width: 126, height: 89, atlas: 512 }

const faceMaps = new Map()
function faceMap(file) {
  if (!faceMaps.has(file)) {
    const map = new TextureLoader().load(`${assets.models}character/soldier/german-lowpoly/${file}`)
    map.colorSpace = SRGBColorSpace
    faceMaps.set(file, pixelate(map))
  }
  return faceMaps.get(file)
}

/** `cloth`, his atlas material, with the face of `file` painted over its face; one program for every face. */
const painted = new WeakMap()
function paintedFace(cloth, file) {
  if (!painted.has(cloth)) painted.set(cloth, new Map())
  const ofCloth = painted.get(cloth)
  if (!ofCloth.has(file)) {
    const material = cloth.clone()
    const clothShader = cloth.onBeforeCompile, clothKey = cloth.customProgramCacheKey()
    // kept among the material's uniforms, so a 3D game that ends frees the face with its other textures
    material.uniforms = { germanFace: { value: faceMap(file) } }
    material.customProgramCacheKey = () => clothKey + '|german-lowpoly-face'
    material.onBeforeCompile = (shader, renderer) => {
      clothShader.call(material, shader, renderer)
      shader.uniforms.germanFace = material.uniforms.germanFace
      const { x, y, width, height, atlas } = faceRect
      shader.fragmentShader = 'uniform sampler2D germanFace;\n' + shader.fragmentShader.replace('#include <map_fragment>',
        ShaderChunk.map_fragment.replace('diffuseColor *= sampledDiffuseColor;', /* glsl */ `
          vec2 face = vec2(vMapUv.x, 1.0 - vMapUv.y) * ${atlas}.0 - vec2(${x}.0, ${y}.0);
          if (all(greaterThanEqual(face, vec2(0.0))) && all(lessThan(face, vec2(${width}.0, ${height}.0)))) {
            vec4 skin = texture2D(germanFace, vec2(face.x / ${width}.0, 1.0 - face.y / ${height}.0));
            sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, skin.rgb, skin.a);
          }
          diffuseColor *= sampledDiffuseColor;
        `))
    }
    ofCloth.set(file, material)
  }
  return ofCloth.get(file)
}

/** `dress`, and over it the face of `file`, one of `faces`, if he has another; made once for each. */
const withFaces = new WeakMap()
export function withFace(dress, file) {
  if (!file) return dress
  if (!withFaces.has(dress)) withFaces.set(dress, new Map())
  const ofDress = withFaces.get(dress)
  if (!ofDress.has(file)) ofDress.set(file, mesh => {
    dress(mesh)
    mesh.traverse(part => {
      if (!part.isSkinnedMesh) return
      const atlas = material => material.name === cloth ? paintedFace(material, file) : material
      part.material = Array.isArray(part.material) ? part.material.map(atlas) : atlas(part.material)
    })
  })
  return ofDress.get(file)
}

const feldgrauDress = soldierDress(picture('feldgrau'), { insignia })
/** His figure in the Wehrmacht's feldgrau, RAL 6006, with the army's badges, by his `unit`, and his `face`. */
export const dressOf = ({ face, ...choices } = {}) => withFace(feldgrauDress(choices), face)

const splinterDress = uniformDress(picture('splittertarn'))
/** His figure in a smock of the army's splinter pattern, which bore no badges, over his feldgrau trousers, and his `face`. */
export const splinterDressOf = face => withFace(splinterDress, face)

/** The face choices shared by the catalogue and Kraljevo, after his own. */
export const catalogueFaces = [
  { id: 'mladji', name: 'Mlađi', value: faces.young },
  { id: 'uglasto', name: 'Uglasto lice', value: faces.angular },
  { id: 'usko', name: 'Usko lice', value: faces.narrow },
  { id: 'starije', name: 'Starije lice', value: faces.older },
]

/** How it looks, sounds and acts, for a character made of a body and its model. */
export const description = held

/** The same rifleman with stick grenades, as the German rifleman's grenadier. */
export const grenadier = withGrenades(description, 'stick')
