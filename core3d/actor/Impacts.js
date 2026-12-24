import * as THREE from 'three'
import Particles from '/core3d/Particles.js'

/**
 * What a round throws up where it strikes, seen from the gun tens of metres away: dust from the ground, sparks off
 * stone, splinters from wood, each burst `size` metres a grain, spreading `grow` times its size in its `life` seconds.
 */
export const impactKinds = {
  ground: { color: 0x8f8068, size: .7, blending: THREE.NormalBlending },
  stone: { color: 0xffc860, size: .3, blending: THREE.AdditiveBlending },
  wood: { color: 0x9a7648, size: .4, blending: THREE.NormalBlending },
}
const burstOf = { life: .4, grow: 5 }

/** The bursts where the gun's rounds strike, `count` of each kind in turn, so a long burst keeps several in the air. */
export default class Impacts {
  constructor(scene, { count = 6 } = {}) {
    this.pools = Object.fromEntries(Object.entries(impactKinds).map(([kind, { color, size, blending }]) => {
      const bursts = Array.from({ length: count }, () => {
        const burst = new Particles({ num: 24, size, color, unitAngle: .25, blending })
        burst.mesh.visible = false
        burst.age = burstOf.life
        scene.add(burst.mesh)
        return burst
      })
      return [kind, { bursts, next: 0 }]
    }))
  }

  /** A burst of `kind` at `at`. */
  burst(at, kind) {
    const pool = this.pools[kind]
    const burst = pool.bursts[pool.next]
    pool.next = (pool.next + 1) % pool.bursts.length
    burst.reset({ pos: new THREE.Vector3(at.x, at.y, at.z) })
    burst.age = 0
  }

  update(dt) {
    const { life, grow } = burstOf
    for (const { bursts } of Object.values(this.pools))
      for (const burst of bursts) {
        if (burst.age >= life) continue
        burst.age += dt
        const share = Math.min(1, burst.age / life)
        burst.mesh.visible = share < 1
        burst.mesh.scale.setScalar(1 + share * (grow - 1))
        burst.mesh.material.opacity = 1 - share
      }
  }
}
