import * as THREE from 'three'

const gone = new THREE.Matrix4().makeScale(0, 0, 0)
const matrix = new THREE.Matrix4()

/**
 * Draws the fort's stones of one shape and material together, one draw for all of them instead of one for each.
 * Every stone stays its own mesh and body, which the physics moves, the scorches stick to and the shots are checked
 * against; only its own drawing is turned off, and its place and tint go to the shared drawing every step. A stone
 * taken out of the scene, as one broken into fragments, is no longer drawn. The scene frees the sets with itself.
 */
export default class FortView {
  constructor({ parts, scene }) {
    const kinds = new Map()
    for (const part of parts) {
      const key = `${part.geometry.uuid}/${part.userData.look.uuid}`
      if (!kinds.has(key)) kinds.set(key, [])
      kinds.get(key).push(part)
    }
    this.sets = [...kinds.values()].map(stones => {
      const { geometry, userData: { look } } = stones[0]
      const mesh = new THREE.InstancedMesh(geometry, look, stones.length)
      mesh.castShadow = mesh.receiveShadow = true
      // stones thrown far would leave the bounds the set had when it was built
      mesh.frustumCulled = false
      stones.forEach((stone, i) => {
        mesh.setColorAt(i, new THREE.Color().setScalar(stone.userData.tint))
        stone.material.visible = false
      })
      scene.add(mesh)
      return { mesh, stones }
    })
    this.update()
  }

  update() {
    for (const { mesh, stones } of this.sets) {
      stones.forEach((stone, i) => mesh.setMatrixAt(i, stone.parent
        ? matrix.compose(stone.position, stone.quaternion, stone.scale) : gone))
      mesh.instanceMatrix.needsUpdate = true
    }
  }
}
