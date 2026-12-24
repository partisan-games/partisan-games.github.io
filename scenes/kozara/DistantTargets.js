import { DynamicDrawUsage, Frustum, Group, InstancedMesh, Matrix4, Sphere, Vector3 } from 'three'
import { loadedModel } from '/core3d/assets/models.js'
import mergeParts from '/core3d/geometry/mergeParts.js'

/** Metres from the camera beyond which a vehicle's wheel is a few pixels, so nobody sees whether it turns. */
export const far = 200

/** `count` copies of `model` with nothing on it moving, its parts joined, as one batch for each of its materials. */
function batchesOf(model, count) {
  const copy = loadedModel(model).clone()
  copy.traverse(part => {
    part.userData.moves = undefined
  })
  mergeParts(copy)
  copy.updateMatrixWorld(true)
  const toModel = copy.matrixWorld.clone().invert(), batches = []
  copy.traverseVisible(part => {
    if (!part.isMesh) return
    const geometry = part.geometry.clone().applyMatrix4(new Matrix4().multiplyMatrices(toModel, part.matrixWorld))
    const batch = new InstancedMesh(geometry, part.material, count)
    batch.instanceMatrix.setUsage(DynamicDrawUsage)
    batch.count = 0
    // its vehicles are looked for in the camera's view one by one
    batch.frustumCulled = false
    batches.push(batch)
  })
  return batches
}

/**
 * Draws the living targets of `views` that are far from the `camera` in a few batches of their kind, in place of their
 * own models, of up to thirty parts each: a column of fifty vehicles would else be most of what a phone draws.
 */
export default class DistantTargets {
  constructor(views, camera) {
    this.camera = camera
    this.kinds = [...Map.groupBy(views, ({ body }) => body.model)]
      .map(([model, views]) => ({ views, batches: batchesOf(model, views.length) }))
    this.mesh = new Group().add(...this.kinds.flatMap(({ batches }) => batches))
    this.mesh.name = 'Kozara distant targets'
    this.sight = new Frustum()
    this.projection = new Matrix4()
    this.bounds = new Sphere(new Vector3())
  }

  update() {
    const { camera, sight, projection, bounds } = this
    camera.updateWorldMatrix(true, false)
    sight.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    for (const { views, batches } of this.kinds) {
      let count = 0
      for (const view of views) {
        const { body, mesh } = view
        view.distant = body.alive && mesh.position.distanceTo(camera.position) > far
        if (!view.distant) continue
        bounds.center.copy(mesh.position)
        // its place is on the ground under its middle
        bounds.radius = body.size.length * 2
        if (!sight.intersectsSphere(bounds)) continue
        mesh.updateMatrix()
        for (const batch of batches) batch.setMatrixAt(count, mesh.matrix)
        count++
      }
      for (const batch of batches) {
        batch.count = count
        batch.instanceMatrix.needsUpdate = true
      }
    }
  }
}
