import { DataTexture, DynamicDrawUsage, InstancedMesh, LinearFilter, MathUtils, MeshBasicMaterial, Object3D, PlaneGeometry } from 'three'

/** One batch of soft shade under the mission's moving targets. */
export default class TargetShadows {
  constructor(targets) {
    this.targets = targets
    const size = 32
    const pixels = new Uint8Array(size * size * 4)
    const radius = (size - 1) / 2
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const distance = Math.hypot(x - radius, y - radius) / radius
        pixels[(y * size + x) * 4 + 3] = Math.round(140 * (1 - MathUtils.smoothstep(distance, .25, 1)))
      }
    const map = new DataTexture(pixels, size, size)
    map.minFilter = map.magFilter = LinearFilter
    map.needsUpdate = true
    const geometry = new PlaneGeometry().rotateX(-Math.PI / 2)
    const material = new MeshBasicMaterial({ map, transparent: true, depthWrite: false })
    this.mesh = new InstancedMesh(geometry, material, targets.length)
    this.mesh.name = 'Kozara target shadows'
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    // This batch follows its column rather than fixed bounds over the terrain.
    this.mesh.frustumCulled = false
    this.pose = new Object3D()
    this.update()
  }

  update() {
    const { pose, mesh } = this
    this.targets.forEach(({ x, y, z, yaw, size }, index) => {
      pose.position.set(x, y + .12, z)
      pose.rotation.y = yaw
      pose.scale.set(size.length * 1.5, 1, size.width * 1.85)
      pose.updateMatrix()
      mesh.setMatrixAt(index, pose.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  }

  end() {
    this.mesh.geometry.dispose()
    this.mesh.material.map.dispose()
    this.mesh.material.dispose()
    this.mesh.dispose()
  }
}
