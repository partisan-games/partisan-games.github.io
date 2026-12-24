import { viewport } from '/core/io/canvas2d.js'

/**
 * Whether an object that lives in world coordinates lies wholly outside what the camera shows. Such objects
 * are judged by the camera (`cameraX`, `cameraY` of the scene), not by the canvas.
 */
export const outsideView = (object, camera) => {
  const x = object.x - camera.cameraX
  const y = object.y - camera.cameraY
  return x < -object.width / 2 || x > viewport.width + object.width / 2 ||
    y < -object.height / 2 || y > viewport.height + object.height / 2
}

/** Whether an object `width` wide about its `x` is in sight of a `camera` (`cameraX`, `width`), wholly or in part. */
export const inSightAcross = (object, camera) =>
  object.x + object.width / 2 > camera.cameraX && object.x - object.width / 2 < camera.cameraX + camera.width

/**
 * The part of the world a scene shows, for bodies that leave play once out of sight: `contains(point)` of a point in
 * metres, where `projection` draws it, within the screen of the `camera` (a scene, with `cameraX` and `cameraY` when
 * its view moves) and `margin` pixels around it.
 */
export const screenView = (projection, camera, margin = 20) => ({
  contains(point) {
    const { x, y } = projection.point(point)
    const left = camera.cameraX ?? 0, top = camera.cameraY ?? 0
    return x >= left - margin && x <= left + viewport.width + margin && y >= top - margin && y <= top + viewport.height + margin
  },
})
