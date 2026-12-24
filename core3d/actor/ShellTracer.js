import * as THREE from 'three'
import { tracerMesh, trailLength } from '/core3d/actor/ProjectilesModel.js'

/** The longest trail a shell draws behind it, in metres. */
const longestTrail = 12

const ahead = new THREE.Vector3()

/**
 * A gun's shell as it is seen in flight, the same for every 3D gun: a glowing head where a `FlyingShell` flies, nose
 * along its flight, and a trail as long as the way it has come, up to `longestTrail` metres.
 */
export default class ShellTracer {
  constructor() {
    this.mesh = tracerMesh.clone(true)
    const [head, trail] = this.mesh.children
    head.scale.set(.7, .7, .16)
    head.material = new THREE.MeshBasicMaterial({ color: 0xffecb5, fog: false, toneMapped: false })
    head.material.userData.outlineParameters = { visible: false }
    trail.scale.set(.75, .75, 0)
    this.trail = trail
    this.mesh.visible = false
  }

  /** Shows `shell` where it flies, or hides it once it has come down. */
  update(shell) {
    const { mesh, trail } = this
    mesh.visible = shell.flying
    if (!mesh.visible) return
    mesh.position.copy(shell.position)
    mesh.lookAt(ahead.copy(shell.position).add(shell.velocity))
    trail.scale.z = Math.min(longestTrail, shell.start.distanceTo(shell.position)) / trailLength
  }

  end() {
    this.mesh.children[0].material.dispose()
  }
}
