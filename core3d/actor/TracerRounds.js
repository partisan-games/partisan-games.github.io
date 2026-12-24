import { Group, Vector3 } from 'three'
import { trailLength, tracerMesh } from '/core3d/actor/ProjectilesModel.js'

/** How far a tracer flies at most, in metres, past which its glow is lost in the haze. */
const farthest = 400
/** Half a tracer's streak, which already lies past the muzzle as it leaves, so none of it shows behind the gun. */
const halfStreak = 3

/**
 * Tracers seen in flight, each a glowing streak, as `tracerMesh` draws it, flying at `speed` metres a second from where
 * it leaves its barrel to where it strikes, so the eye follows where a burst goes. Its meshes sit in its own group, in
 * the world's coordinates, which the scene adds.
 */
export default class TracerRounds {
  constructor({ speed }) {
    this.speed = speed
    this.mesh = new Group()
    this.flying = []
  }

  /** A tracer from `from` towards `to`, both `{ x, y, z }`. */
  fire(from, to) {
    const start = new Vector3(from.x, from.y, from.z)
    const way = new Vector3(to.x, to.y, to.z).sub(start)
    const distance = Math.min(farthest, way.length())
    way.normalize()
    const mesh = tracerMesh.clone()
    mesh.lookAt(way)
    const trail = mesh.getObjectByName('trail')
    trail.scale.z = .001
    mesh.position.copy(start).addScaledVector(way, halfStreak)
    this.mesh.add(mesh)
    this.flying.push({ mesh, trail, from: start, way, distance, flown: halfStreak })
  }

  update(dt) {
    for (const round of [...this.flying]) {
      round.flown += this.speed * dt
      if (round.flown >= round.distance) {
        round.mesh.removeFromParent()
        this.flying.splice(this.flying.indexOf(round), 1)
        continue
      }
      round.mesh.position.copy(round.from).addScaledVector(round.way, round.flown)
      // its trail reaches no further back than the muzzle
      round.trail.scale.z = Math.max(.001, Math.min(1, (round.flown - halfStreak) / trailLength))
    }
  }

  end() {
    for (const { mesh } of this.flying) mesh.removeFromParent()
    this.flying.length = 0
  }
}
