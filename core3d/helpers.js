import * as THREE from 'three'
import { dir } from '/core3d/constants.js'
import { assets } from '/config.js'
import { shuffle } from '/core/utils/random.js'

const { randFloat, randFloatSpread } = THREE.MathUtils
const raycaster = new THREE.Raycaster()

export async function createOrbitControls(camera, domElement) {
  const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js')
  const controls = new OrbitControls(camera, domElement)
  controls.maxPolarAngle = Math.PI / 2 - 0.1 // keeps the camera above the ground, though not in every scene
  controls.enableKeys = false
  controls.minDistance = 2
  controls.zoomSpeed = .3
  controls.enableDamping = true
  controls.dampingFactor = 0.1
  return controls
}

export const mapRange = (value, inMin, inMax, outMin, outMax) =>
  (value - inMin) * (outMax - outMin) / (inMax - inMin) + outMin

/*
  @return shuffled coordinates for given mapSize
*/
export function getEmptyCoords({
  mapSize = 400, fieldSize = 20, offSet = fieldSize * .5, emptyCenter = 0
} = {}) {
  const halfSize = mapSize * .5
  const coords = []
  for (let x = -halfSize; x < halfSize; x += fieldSize)
    for (let z = -halfSize; z < halfSize; z += fieldSize)
      if ((x <= -emptyCenter || x >= emptyCenter || z <= -emptyCenter || z >= emptyCenter)) {
        const xOffset = randFloatSpread(offSet), zOffset = randFloatSpread(offSet)
        coords.push({ x: x + xOffset, y: 0, z: z + zOffset })
      }

  shuffle(coords)
  return coords
}

export const maxItems = (mapSize, fieldSize) => Math.pow(mapSize / fieldSize, 2)

/* MOUSE / CURSOR */

/* returns 2D normalized device coordinates of the mouse, between -1 and 1. */
/**
 * The scene `object` is in, where an effect placed by a point of the world belongs: in a parent that rides, as a
 * train, the point would be taken in the parent's coordinates. Null while it is in none.
 */
export const sceneOf = object => {
  let root = object
  while (root.parent) root = root.parent
  return root.isScene ? root : null
}

export const getMesh = obj => {
  if (obj.type === 'Mesh') return obj
  let mesh = obj
  obj.traverse(child => {
    if (child.type === 'Mesh') mesh = child
    return
  })
  return mesh
}

/* @param key: x, y or z (represents width, height and depth) */
export const getSize = (mesh, key) => {
  const box = new THREE.Box3().setFromObject(mesh)
  return key
    ? box.max[key] - box.min[key]
    : {
      x: box.max.x - box.min.x,
      y: box.max.y - box.min.y,
      z: box.max.z - box.min.z,
    }
}

export const getHeight = mesh => getSize(mesh, 'y')

/** The box of the visible skinned body of `mesh` as posed now, in the world, without what it wears or carries rigidly. */
export const bodyBox = mesh => {
  mesh.updateMatrixWorld(true)
  const box = new THREE.Box3()
  mesh.traverseVisible(part => {
    if (!part.isSkinnedMesh) return
    part.skeleton.update()
    box.expandByObject(part, true)
  })
  return box
}

// geometry.center() not working for groups stackoverflow.com/questions/28848863
export const centerMesh = mesh => {
  const box = new THREE.Box3().setFromObject(mesh)
  box.getCenter(mesh.position) // re-sets mesh position
  mesh.position.multiplyScalar(-1)
}

export const adjustHeight = mesh => mesh.translateY(getHeight(mesh) / 2)

export function randomGray(min = 175, max = 250) { // range 0-255
  const v = (randFloat(min, max) | 0).toString(16)
  return '#' + v + v + v
}

// colorful = 0 for gray nianses only
export function randomGrayish({ min = .3, max = .7, colorful = .02 } = {}) {
  const gray = randFloat(min, max)
  const color = new THREE.Color(
    gray + (colorful ? randFloat(-colorful, colorful) : 0),
    gray + (colorful ? randFloat(-colorful, colorful) : 0),
    gray + (colorful ? randFloat(-colorful, colorful) : 0)
  )
  return color
}

// @param color hex, return THREE.Color()
export function similarColor(color, range = .25) {
  const factor = randFloat(-range, range)
  const hsl = {}
  const { h, s, l } = new THREE.Color(color).getHSL(hsl)
  const newCol = new THREE.Color().setHSL(h + h * factor, s, l + l * factor / 4)
  return newCol
}

export const getIntersects = (raycaster, target) => (
  Array.isArray(target)
    ? raycaster.intersectObjects(target)
    : raycaster.intersectObject(target)
).filter(x => x.object.type !== 'Points') // ignore particles

export function findGround({ solids, pos, y = 200 }) {
  const origin = { x: pos.x, y: pos.y + y, z: pos.z }
  raycaster.set(origin, dir.down)
  const intersects = getIntersects(raycaster, solids)
  return intersects?.[0]
}

export const getGroundY = ({ solids, pos, y }) => findGround({ solids, pos, y })?.point?.y || 0

export const putOnSolids = (mesh, solids, adjustment = 0) => {
  mesh.position.y = getGroundY({ solids, pos: mesh.position }) + adjustment
}

const raycast = (mesh, dir, y) => {
  const direction = dir.clone().applyQuaternion(mesh.quaternion)
  const bodyCenter = mesh.position.clone()
  bodyCenter.y += y
  raycaster.set(bodyCenter, direction)
  return raycaster
}

export const intersect = (mesh, solids, dir, height = getHeight(mesh) * .5) => {
  const raycaster = raycast(mesh, dir, height)
  return getIntersects(raycaster, solids)
}

export const createTexture = ({ file, repeat = 1 } = {}) => {
  const texture = new THREE.TextureLoader().load(`${assets.textures}${file}`)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.magFilter = THREE.NearestFilter
  texture.repeat.set(repeat, repeat)
  return texture
}

/** A picture of the ground in true colours, smooth close up and sharp far off and at a slant, as the eye sees it. */
export const groundTexture = ({ anisotropy = 8, ...options }) => {
  const texture = createTexture(options)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.magFilter = THREE.LinearFilter
  texture.anisotropy = anisotropy
  return texture
}

export const sample = arr => arr[Math.floor(Math.random() * arr.length)]
