import * as THREE from 'three'
import { isHandheld } from '/config.js'

const images = new THREE.ImageLoader()
const textures = new THREE.TextureLoader()
const pending = new WeakMap()
const loading = new Map()
const bounds = new THREE.Sphere()
const cameraPosition = new THREE.Vector3()
let wallColor

function loadImage(url) {
  if (!loading.has(url)) {
    const image = images.loadAsync(url).finally(() => loading.delete(url))
    loading.set(url, image)
  }
  return loading.get(url)
}

/** Keeps a wall visible with a plain color while its decorative image is out of range or in transit. */
export function facadeMap(url, distance) {
  if (!isHandheld || !distance) return textures.load(url)
  if (!wallColor) {
    wallColor = document.createElement('canvas')
    wallColor.width = wallColor.height = 1
    const context = wallColor.getContext('2d')
    context.fillStyle = '#aaa59c'
    context.fillRect(0, 0, 1, 1)
  }
  const map = new THREE.CanvasTexture(wallColor)
  pending.set(map, { url, retryAt: 0 })
  return map
}

/** Requests the art when a visible wall falls within `distance` of the camera, measured from its bounds. */
export function streamFacadeMaps(mesh, distance) {
  if (!isHandheld || !distance) return mesh
  const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
  if (!materials.some(({ map }) => pending.has(map))) return mesh
  mesh.onBeforeRender = (renderer, scene, camera, geometry, { map }) => {
    const request = pending.get(map)
    if (!request || renderer.info.render.frame < request.retryAt) return
    if (!geometry.boundingSphere) geometry.computeBoundingSphere()
    bounds.copy(geometry.boundingSphere).applyMatrix4(mesh.matrixWorld)
    cameraPosition.setFromMatrixPosition(camera.matrixWorld)
    if (bounds.center.distanceToSquared(cameraPosition) > (distance + bounds.radius) ** 2) return

    request.retryAt = Infinity
    loadImage(request.url).then(image => {
      // the card keeps a texture at its first size: the plain one is freed, so that the picture gets its own
      map.dispose()
      map.image = image
      map.needsUpdate = true
      pending.delete(map)
    }, () => {
      request.retryAt = renderer.info.render.frame + 150
    })
  }
  return mesh
}
