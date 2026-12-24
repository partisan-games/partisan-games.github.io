import { DynamicDrawUsage, Frustum, InstancedMesh, Matrix4, Sphere } from 'three'

/** How many of one shape a set has room for at first; it doubles when full. */
const room = 16

/**
 * Draws many copies of a few models that ride on bodies the physics moves, as walls of bags and stretches of wire, one
 * draw for each of their shapes instead of one for every part of every copy. Copies join as they are built (`add`), each
 * staying where it is in the scene, for its body to carry, a shot to strike and its game to squash; only its own drawing
 * is turned off. Called before each frame is drawn, `update` takes the places of those the `camera` sees or, for the
 * shadows they cast into its view, nearer to it than `near` metres; one taken out of the scene is drawn no more. The
 * scene frees the sets with itself.
 */
export default class MovingCopies {
  constructor({ scene, camera, near = 0 }) {
    Object.assign(this, { scene, camera, near })
    this.sets = new Map()
    this.sight = new Frustum()
    this.projection = new Matrix4()
    this.bounds = new Sphere()
  }

  /** Draws the parts of `copy`, in the scene already, among those of their shape and look from now on. */
  add(copy) {
    copy.traverse(part => {
      if (!part.isMesh) return
      const { geometry, material: look } = part
      const key = `${geometry.uuid}/${look.uuid}`
      if (!this.sets.has(key)) {
        // the parts wear an unseen copy of their look, so a shot still strikes them
        const unseen = Object.assign(look.clone(), { visible: false })
        this.sets.set(key, { unseen, parts: [], mesh: this.makeSet(part, room) })
      }
      const set = this.sets.get(key)
      set.parts.push(part)
      part.material = set.unseen
      if (set.parts.length <= set.mesh.instanceMatrix.count) return
      const full = set.mesh
      set.mesh = this.makeSet(full, full.instanceMatrix.count * 2)
      full.removeFromParent()
      full.dispose()
    })
  }

  /** An empty set of the shape and look of `like` with room for `count`. */
  makeSet(like, count) {
    const mesh = new InstancedMesh(like.geometry, like.material, count)
    mesh.name = like.name
    mesh.castShadow = like.castShadow
    mesh.receiveShadow = like.receiveShadow
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    mesh.count = 0
    // its copies are looked for in the camera's view one by one
    mesh.frustumCulled = false
    this.scene.add(mesh)
    return mesh
  }

  inScene(part) {
    let root = part
    while (root.parent) root = root.parent
    return root === this.scene
  }

  update() {
    const { camera, near, sight, projection, bounds } = this
    camera.updateWorldMatrix(true, false)
    sight.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    for (const { mesh, parts } of this.sets.values()) {
      if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere()
      let count = 0
      for (const part of parts) {
        if (!this.inScene(part)) continue
        part.updateWorldMatrix(true, false)
        bounds.copy(mesh.geometry.boundingSphere).applyMatrix4(part.matrixWorld)
        if (sight.intersectsSphere(bounds) || bounds.distanceToPoint(camera.position) < near)
          mesh.setMatrixAt(count++, part.matrixWorld)
      }
      mesh.count = count
      mesh.instanceMatrix.needsUpdate = true
    }
  }
}
