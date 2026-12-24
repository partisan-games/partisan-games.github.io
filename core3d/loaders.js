import * as THREE from 'three'

import { getHeight, centerMesh, adjustHeight, bodyBox } from '/core3d/helpers.js'
import { assets } from '/config.js'
import mergeParts from '/core3d/geometry/mergeParts.js'
import mergeSkins from '/core3d/geometry/mergeSkins.js'
import { wearOwnMarkings } from '/core3d/markings.js'
import optimizeGeometry from '/core3d/assets/optimizeGeometry.js'
import { sourceOf, withMadeClips } from '/core3d/actor/characters/madeClips.js'
import { pixelate } from '/core3d/assets/pixelArt.js'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { assetUrl } from '/core/io/phoneAssets.js'
import textureReplacements from '/data/textureReplacements.json' with { type: 'json' }

const textureLoader = new THREE.TextureLoader()

function modelAsset(url, gameAssets) {
  const prefix = location.origin !== 'null' && url.startsWith(location.origin + '/') ? location.origin : ''
  const path = url.slice(prefix.length)
  const canonical = textureReplacements[path] ?? path
  if (!gameAssets) return prefix + canonical
  return prefix + assetUrl(canonical, gameAssets, { width: gameAssets.width > 800 ? 512 : 256 })
}

const getScale = (mesh, newHeight) => {
  const height = getHeight(mesh)
  const scale = newHeight / height
  return scale
}

/* preserves model orientation */
const createGroup = model => {
  const group = new THREE.Group()
  group.add(model)
  return group
}

/**
 * Paints anew the materials of `model` that `materials` names, so one file serves several looks: each gets its `color`
 * (linear, as glTF writes it) and its `map`, a picture under the models folder drawn on the UVs and sampling of the
 * picture it replaces (or glTF defaults for a bare material), sharp when `pixelated`; `channel` may select a separate UV layout.
 */
async function repaint(model, materials, gameAssets) {
  const pictures = new Map()
  const picture = path => {
    if (!pictures.has(path)) pictures.set(path, textureLoader.loadAsync(modelAsset(assets.models + path, gameAssets)))
    return pictures.get(path)
  }
  const named = new Set()
  model.traverse(child => child.isMesh && [child.material].flat()
    .forEach(material => Object.hasOwn(materials, material.name) && named.add(material)))
  await Promise.all([...named].map(async material => {
    const { color, map, pixelated, channel } = materials[material.name]
    // Keep the original color when a livery adds the material's first map.
    if (map && !material.map && material.userData.bare === undefined)
      material.userData.bareLinear = material.color.toArray()
    if (color) material.color.setRGB(...color)
    if (!map) return
    const image = await picture(map)
    const painted = material.map?.clone() ?? image.clone()
    if (!material.map) {
      painted.flipY = false
      painted.colorSpace = THREE.SRGBColorSpace
    }
    painted.source = image.source
    if (channel !== undefined) painted.channel = channel
    painted.needsUpdate = true
    if (pixelated) pixelate(painted)
    material.map = painted
  }))
}

const prepareMesh = async({ model: imported, file, size = 2, texture, materials, markings, pixelated, angle, axis = [0, 1, 0], animations, shouldCenter, shouldAdjustHeight, fitVisible, castShadow = true, receiveShadow = false, scale = getScale(imported, size), mergeStill, mergeAlike, gameAssets }) => {
  let model = imported
  if (fitVisible) {
    // Keep the imported rig's scale and bind matrices intact. Its visible skin can be offset from its skeleton.
    model.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(model, true)
    const factor = size / (box.max.y - box.min.y)
    model = createGroup(model)
    model.scale.setScalar(factor)
    const center = box.getCenter(new THREE.Vector3())
    model.position.set(-center.x, -box.min.y, -center.z).multiplyScalar(factor)
    model = createGroup(model)
  } else model.scale.set(scale, scale, scale)
  // turned first, so that it is centred and set on the ground as it stands
  if (angle) model.rotateOnWorldAxis(new THREE.Vector3(...axis), angle)
  // https://stackoverflow.com/questions/28848863/
  if (shouldCenter) centerMesh(model)
  if (shouldAdjustHeight) adjustHeight(model)

  if (materials) await repaint(imported, materials, gameAssets)
  const map = texture ? await textureLoader.loadAsync(modelAsset(assets.textures + texture, gameAssets)) : null

  model.traverse(child => {
    if (child.isMesh) {
      child.castShadow = castShadow
      child.receiveShadow = receiveShadow
      // the model's own texture in a material of its own, drawn from the sides the old one was (`doubleSide`)
      if (map) child.material = new THREE.MeshLambertMaterial({ map, side: [child.material].flat()[0].side })
      // Optional vertex paint belongs to the bare look, not to the colours of its atlas.
      for (const material of [child.material].flat())
        if (material.map && material.userData.bareVertexColors) material.vertexColors = false
      // a pixel-art texture, given or the model's own, is drawn by the nearest pixel, its pixels sharp
      if (pixelated) [child.material].flat().forEach(({ map: own }) => {
        if (!own) return
        pixelate(own)
      })
      if (!child.geometry.attributes.normal) child.geometry.computeVertexNormals()
      // a figure is drawn from inside too, where its clothes are open or turned inside out (owner, 2026-12-02)
      if (child.isSkinnedMesh) [child.material].flat().forEach(material => {
        material.side = THREE.DoubleSide
      })
    }
  })

  // an imported model splits a material into many runs, each a draw of its own; a figure's are regrouped once it is
  // dressed (makeCharacter), as its dress reads them as made
  const still = []
  model.traverse(child => child.isMesh && !child.isSkinnedMesh && still.push(child))
  for (const part of still) optimizeGeometry(part)

  if (mergeAlike) mergeSkins(imported)
  // a model whose parts never move apart draws each material at once; merged within the imported model, not a
  // fitVisible wrapper, so its markings find the merged parts there
  if (mergeStill) mergeParts(imported)
  // its markings lie on its parts as they end up, placed in the space of the model as its file holds it
  wearOwnMarkings(imported, file, markings)

  const mesh = createGroup(model)
  if (fitVisible) {
    mesh.updateMatrixWorld(true)
    mesh.userData.visibleSize = new THREE.Box3().setFromObject(mesh, true).getSize(new THREE.Vector3())
  }
  if (animations) mesh.userData.animations = animations
  // the address of the model's file, which every clone keeps
  mesh.userData.file = assets.models + file
  return mesh
}

export const loadObj = async params => {
  const { file, mtl } = params
  const { OBJLoader } = await import('three/examples/jsm/loaders/OBJLoader.js')
  const { MTLLoader } = await import('three/examples/jsm/loaders/MTLLoader.js')

  const objLoader = new OBJLoader()
  const mtlLoader = new MTLLoader()
  mtlLoader.setMaterialOptions({ side: THREE.DoubleSide })

  if (mtl) {
    const materials = await mtlLoader.loadAsync(`${assets.models}${mtl}`)
    objLoader.setMaterials(materials)
  }
  const model = await objLoader.loadAsync(`${assets.models}${file}`)
  return await prepareMesh({ model, ...params })
}

const dracoDecoder = '/libs/three/examples/jsm/libs/draco/'
let dracoLoader

/** A GLTF loader that also reads Draco-compressed geometry, its decoder shared and fetched only by a model that has it. */
async function gltfLoader(gameAssets) {
  const [{ GLTFLoader }, { DRACOLoader }] = await Promise.all([import('three/examples/jsm/loaders/GLTFLoader.js'),
    import('three/examples/jsm/loaders/DRACOLoader.js')])
  dracoLoader ??= new DRACOLoader().setDecoderPath(dracoDecoder)
  const manager = new THREE.LoadingManager().setURLModifier(url => modelAsset(url, gameAssets))
  return new GLTFLoader(manager).setDRACOLoader(dracoLoader)
}

export async function loadGlb(params) {
  const { gameAssets } = params
  const url = modelAsset(assets.models + params.file, gameAssets)
  // its clips go with its scene, as a copy keeps them
  const model = await parsedOnce(JSON.stringify([url, gameAssets?.width]), async() => {
    const { scene, animations } = await (await gltfLoader(gameAssets)).loadAsync(url)
    return Object.assign(scene, { animations })
  })
  return await prepareMesh({ model, animations: model.animations, ...params })
}

export async function loadDae(params) {
  const { ColladaLoader } = await import('three/examples/jsm/loaders/ColladaLoader.js')

  const colladaLoader = new ColladaLoader()
  const { scene } = await colladaLoader.loadAsync(`${assets.models}${params.file}`)
  return await prepareMesh({ model: scene, animations: scene.animations, ...params })
}

export async function loadMd2(params) {
  const { file, texture } = params
  const { MD2Loader } = await import('three/examples/jsm/loaders/MD2Loader.js')

  const loader = new MD2Loader()
  const map = await textureLoader.loadAsync(modelAsset(assets.models + texture, params.gameAssets))
  const geometry = await loader.loadAsync(`${assets.models}${file}`)
  const { animations } = geometry
  const material = new THREE.MeshLambertMaterial({ map })
  const model = new THREE.Mesh(geometry, material)
  return await prepareMesh({ model, animations, ...params, texture: null })
}

/**
 * Where a model's picture loads from: one exported with its pictures at a web address, as the site it came from,
 * finds them by file name in its own `folder`, so a game never asks another site for them; the loader may have put
 * the folder before that address. Model pictures are kept as WebP, whatever format the model names.
 */
const fromOwnFolder = folder => url => {
  // a picture the file holds itself, which the loader reads from memory
  if (/^(blob|data):/.test(url)) return url
  const own = /https?:\/\//.test(url.replace(location.origin, '')) ? folder + url.split('/').pop() : url
  return own.replace(/\.(jpe?g|png|tga)$/i, '.webp')
}

const parsing = new Map()

/**
 * A model file parsed once for all who ask for it, by `key`, while it is parsed: each gets a copy it can prepare its own
 * way (`ownCopy`), and the last the parsed model itself, so nothing is kept once they have it. Who asks later, or after
 * a failure, parses anew.
 */
function parsedOnce(key, parse) {
  if (!parsing.has(key)) {
    const entry = { waiting: 0, promise: parse() }
    entry.promise.finally(() => parsing.delete(key)).catch(() => {})
    parsing.set(key, entry)
  }
  const entry = parsing.get(key)
  entry.waiting++
  return entry.promise.then(model => --entry.waiting ? ownCopy(model) : model)
}

// one blank pixel, read from memory, in place of a picture no figure shows
const blankPicture = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='

/**
 * An FBX model, its pictures found by `texture`, else in its own folder; without them, when `ownPictures` is false, as
 * every figure of it is dressed in pictures of its own.
 */
async function parseFbx(file, texture, gameAssets, ownPictures, missingPictures) {
  const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js')
  const manager = new THREE.LoadingManager()
  const resolve = !ownPictures ? url => /\.(jpe?g|png|tga|webp)$/i.test(url) ? blankPicture : url
    : texture ? url => /\.(jpe?g|png|tga)$/i.test(url) ? assets.textures + texture : url
      : fromOwnFolder(assets.models + file.slice(0, file.lastIndexOf('/') + 1))
  manager.setURLModifier(url => {
    // An empty exported texture name resolves to the model's directory, not an image.
    const resolved = resolve(url)
    if (!url || /(?:\/|\/\.)$/.test(url) || missingPictures.includes(resolved.split('/').pop())) return blankPicture
    return modelAsset(resolved, gameAssets)
  })
  return new FBXLoader(manager).loadAsync(`${assets.models}${file}`)
}

/**
 * A copy of a parsed `model` that a description prepares its own way: its own nodes, bones, geometry and materials, as
 * looks regroup and repaint them; the clips and pictures shared, as no preparation changes them (a picture made sharp
 * is the same for all who ask for the file sharp).
 */
function ownCopy(model) {
  const copy = cloneSkinned(model)
  copy.animations = model.animations
  copy.traverse(child => {
    if (!child.isMesh) return
    child.geometry = child.geometry.clone()
    child.material = Array.isArray(child.material) ? child.material.map(material => material.clone()) : child.material.clone()
  })
  return copy
}

export async function loadFbx(params) {
  const { file = 'model.fbx', texture, doubleSide, alphaTest, gameAssets, ownPictures = true, missingPictures = [] } = params
  const model = await parsedOnce(JSON.stringify([file, texture, gameAssets?.width, ownPictures, missingPictures]),
    () => parseFbx(file, texture, gameAssets, ownPictures, missingPictures))

  // fix holes in model, in every material of a part that has several
  if (doubleSide) model.traverse(child => {
    if (child.isMesh) [child.material].flat().forEach(material => {
      material.side = THREE.DoubleSide
    })
  })

  // a part drawn as a picture on a square, as a wheel, shows only the picture, not its transparent corners
  if (alphaTest) model.traverse(child => {
    if (child.isMesh) [child.material].flat().forEach(material => {
      material.alphaTest = alphaTest
    })
  })

  // a file's own single clip goes by the name the description gives it
  const own = ([first, ...rest]) => first ? [Object.assign(first.clone(), { name: params.name }), ...rest] : []
  const animations = params.animations ?? own(model.animations)

  return await prepareMesh({ model, animations, ...params })
}

const hipsTrack = 'mixamorigHips.position'

/**
 * `clips` of a Mixamo rig with its hips moved `factor` times as far, for a body whose hips stand that many times as high
 * as those of the rig the clips were made for, so that its feet stay on the ground; the clips as they are at 1.
 */
export const scaleHips = (clips, factor) => factor === 1 ? clips : clips.map(clip => {
  if (!clip.tracks.some(({ name }) => name === hipsTrack)) return clip
  const scaled = clip.clone()
  for (const track of scaled.tracks) if (track.name === hipsTrack) track.values = track.values.map(value => value * factor)
  return scaled
})

/**
 * The clips of the motion files `names` (an array or a dict object) in the folder `prefix`, each named after its file:
 * GLB files of Mixamo clips alone, their hips in the centimetres of the shared motions (`scripts/fbx-motions-glb.js`).
 */
export async function loadMotions(names, prefix = '') {
  const loader = await gltfLoader()
  const uniques = Array.from(new Set((Array.isArray(names) ? names : Object.values(names)).flat()))
  return Promise.all(uniques.map(async name => {
    const { animations: [clip] } = await loader.loadAsync(`${assets.models}${prefix}${name}.glb`)
    return Object.assign(clip, { name })
  }))
}

/** The frames a second at which a clip is cut. */
const clipRate = 30

/** `clips`, each named in `starts` cut to begin that many seconds in, as a throw without its start; the others as they are. */
export const startClips = (clips, starts = {}) => clips.map(clip => !starts[clip.name] ? clip
  : THREE.AnimationUtils.subclip(clip, clip.name, Math.round(starts[clip.name] * clipRate), Math.round(clip.duration * clipRate) + 1, clipRate))

const along = new THREE.Vector3(0, 1, 0), turn = new THREE.Quaternion(), hand = new THREE.Quaternion()

/**
 * `clips` with each forearm of a Mixamo rig turned about its length by `share` of its hand's twist about the same, and
 * the hand by as much less, so that the hand stays where it was: the rig twists the wrist alone, which skinning pinches
 * to a point, while a real forearm turns along its length. A bone's length is its +Y, as in Mixamo rigs.
 */
export const spreadTwist = (clips, share) => !share ? clips : clips.map(clip => {
  const tracks = clip.tracks.map(track => track.clone())
  for (const side of ['Left', 'Right']) {
    const at = name => tracks.findIndex(track => track.name === `mixamorig${side}${name}.quaternion`)
    const [armAt, wristAt] = [at('ForeArm'), at('Hand')]
    if (armAt < 0 || wristAt < 0) continue
    // both at the keys of either, as a clip without its redundant keys keeps different ones for each
    const times = Float32Array.from(new Set([...tracks[armAt].times, ...tracks[wristAt].times])).sort()
    const [arm, wrist] = [armAt, wristAt].map(index => {
      const track = tracks[index], interpolant = track.createInterpolant()
      const values = new Float32Array(times.length * 4)
      times.forEach((time, i) => values.set(interpolant.evaluate(time), i * 4))
      tracks[index] = new THREE.QuaternionKeyframeTrack(track.name, times, values)
      return tracks[index]
    })
    for (let i = 0; i < times.length; i++) {
      hand.fromArray(wrist.values, i * 4)
      // the shorter way round, whichever sign the quaternion has
      const sign = Math.sign(hand.w) || 1
      turn.setFromAxisAngle(along, 2 * Math.atan2(sign * hand.y, sign * hand.w) * share)
      new THREE.Quaternion().fromArray(arm.values, i * 4).multiply(turn).toArray(arm.values, i * 4)
      hand.premultiply(turn.invert()).toArray(wrist.values, i * 4)
    }
  }
  return new THREE.AnimationClip(clip.name, clip.duration, tracks)
})

// the moments of a clip at which a body is measured, evenly through it
const groundSamples = 4

/**
 * `clips` of the Mixamo rig of `mesh`, each with its hips raised or lowered by as much as the clip takes the body's
 * lowest point, at the lowest of `groundSamples` moments, from where its soles stand in the rig's own pose, so that a
 * body of other proportions stands or kneels on the ground in each of them, never in it; stopped, the mixer puts the
 * rig back as it was.
 */
const groundClips = (mesh, clips) => {
  const hips = mesh.getObjectByName('mixamorigHips')
  const standing = bodyBox(mesh).min.y
  const unit = hips.parent.getWorldScale(new THREE.Vector3()).y
  const grounded = clips.map(clip => {
    if (!clip.tracks.some(({ name }) => name === hipsTrack)) return clip
    const mixer = new THREE.AnimationMixer(mesh)
    mixer.clipAction(clip).play()
    const lowest = Math.min(...Array.from({ length: groundSamples }, (_, k) => {
      mixer.setTime(clip.duration * k / groundSamples)
      return bodyBox(mesh).min.y
    }))
    const lift = (standing - lowest) / unit
    mixer.stopAllAction()
    const raised = clip.clone()
    for (const track of raised.tracks)
      if (track.name === hipsTrack) track.values = track.values.map((value, i) => i % 3 === 1 ? value + lift : value)
    return raised
  })
  mesh.updateMatrixWorld(true)
  return grounded
}

/**
 * How high the hips of the men's rig stand, for which the shared motions were made, in its own units, as those of
 * `resistance-fighter/model.fbx`; a figure's other hips move by the motions in proportion, or it would float above the
 * ground or sink into it.
 */
export const motionHips = 140.67

/**
 * Its folder's shared `clips` fitted to the body of `mesh`, if the rig they were made for had its hips at `motionHips`:
 * its hips moved in proportion to its own (`scaleHips`), and then set so that its feet stand on the ground
 * (`groundClips`); without `motionHips`, the clips as they are.
 */
export const fittedClips = (mesh, clips, motionHips) => !motionHips ? clips
  : groundClips(mesh, scaleHips(clips, mesh.getObjectByName('mixamorigHips').position.y / motionHips))

/** `mesh` playing its folder's shared `clips` fitted to its body (`fittedClips`). */
const fitHips = (mesh, clips, motionHips) => {
  if (!motionHips) return mesh
  const fitted = new Map(fittedClips(mesh, clips, motionHips).map((clip, i) => [clips[i], clip]))
  mesh.userData.animations = mesh.userData.animations.map(clip => fitted.get(clip) ?? clip)
  return mesh
}

/**
 * The clips `names` of the motions shared by the models of the folder `prefix`, which keep apart in its own
 * `animations/` folder, as a model of it with `clipStarts` and `forearmTwist` plays them; a clip made of another loads
 * that one.
 */
export const sharedClips = ({ prefix, clipStarts, forearmTwist }, names) =>
  loadMotions(names.map(sourceOf), prefix + 'animations/')
    .then(clips => withMadeClips(spreadTwist(startClips(clips, clipStarts), forearmTwist), names))

/*
* Handle model load and preparation (scale, rotate, etc.)
* param object: { file, size, texture, materials, mtl, angle, axis, shouldCenter, shouldAdjustHeight, ... }
  * param.animDict is needed for separate fbx animations; param.clipStarts cuts some of them to begin later (`startClips`);
  * param.forearmTwist turns the forearms with the hands (`spreadTwist`); param.motionHips, the height of the hips of
  * the rig the shared motions were made for, in its own units, fits them to a body of other proportions (`scaleHips`)
  * param.ownPictures false loads an FBX without the pictures it names, for a model every figure of which is dressed
  * param.size sometimes not working, so you must use 'scale'
* returns a promise that resolves with the { mesh, animations }
*/
export const loadModel = async param => {
  const params = typeof param === 'object' ? param : { file: param }
  const ext = params.file.split('.').pop()
  switch (ext) {
    case 'obj':
      return loadObj(params)
    case 'glb':
    case 'gltf':
      return loadGlb(params)
    case 'dae':
      return loadDae(params)
    case 'md2':
      return loadMd2(params)
    case 'fbx':
      const { prefix, file, animDict } = params
      if (prefix) {
        params.file = prefix + file
        if (animDict) {
          // the body and its motions download together; the clips are fitted to the body once both are in
          const [mesh, animations] = await Promise.all([loadFbx({ ...params, animations: [] }), sharedClips(params, Object.values(animDict).flat())])
          mesh.userData.animations = animations
          return fitHips(mesh, animations, params.motionHips)
        }
      }
      return loadFbx(params)
    default:
      throw new Error(`Unknown file extension: ${ext}`)
  }
}
