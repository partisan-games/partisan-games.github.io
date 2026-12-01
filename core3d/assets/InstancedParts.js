import * as THREE from 'three'

const gone = new THREE.Matrix4().makeScale(0, 0, 0)
const matrix = new THREE.Matrix4()

/**
 * Draws many loose parts of one shape and look together, one draw for all of them instead of one for each, as the
 * stones of a fort or the blocks of a wall. Every part stays its own mesh and body, which the physics moves, marks
 * stick to and shots are checked against; only its own drawing is turned off, and its place goes to the shared
 * drawing every `update`. A part's look is `userData.look`, else its material, and `userData.tint`, if any, shades it.
 * A part taken out of the scene, as one broken into fragments, is no longer drawn. The scene frees the sets with itself.
 */
export default class InstancedParts {
  constructor({ parts, scene }) {
    const kinds = new Map()
    for (const part of parts) {
      const look = part.userData.look ?? part.material
      const key = `${part.geometry.uuid}/${look.uuid}`
      if (!kinds.has(key)) kinds.set(key, { look, parts: [] })
      kinds.get(key).parts.push(part)
    }
    this.sets = [...kinds.values()].map(({ look, parts: kind }) => {
      const mesh = new THREE.InstancedMesh(kind[0].geometry, look, kind.length)
      mesh.castShadow = mesh.receiveShadow = true
      // parts thrown far would leave the bounds the set had when it was built
      mesh.frustumCulled = false
      // a part that wears the shared look itself gets an unseen copy, so hiding it does not hide the set
      let unseen
      kind.forEach((part, i) => {
        if ('tint' in part.userData) mesh.setColorAt(i, new THREE.Color().setScalar(part.userData.tint))
        if (part.material === look) part.material = unseen ??= look.clone()
        part.material.visible = false
      })
      scene.add(mesh)
      return { mesh, parts: kind }
    })
    this.update()
  }

  update() {
    for (const { mesh, parts } of this.sets) {
      parts.forEach((part, i) => mesh.setMatrixAt(i, part.parent
        ? matrix.compose(part.position, part.quaternion, part.scale) : gone))
      mesh.instanceMatrix.needsUpdate = true
    }
  }
}
