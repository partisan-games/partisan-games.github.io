import * as THREE from 'three'
import { barrelFlashes } from '/core3d/actor/BarrelFlash.js'
import ProjectilesModel from '../ProjectilesModel.js'
import aimsAtTarget from '../derived/aimsAtTarget.js'

const roundMesh = new THREE.Mesh(new THREE.SphereGeometry(.3), new THREE.MeshBasicMaterial({ color: 0x333333 }))

/**
 * How a building looks in 3D: its model standing on the ground where the body is, its `origin` that share of its height
 * above the ground; a factory's chimney smoking at `chimney`; burning once it is destroyed, or with `smokyChance`
 * smoking; and, for a tower, the rounds its gun fires, its turret, if its model has one, turning to its target. It only
 * reads the body.
 */
export default class BuildingModel {
  constructor(body, { mesh, chimney = null, origin = 0, smokyChance = 0, random = Math.random }) {
    this.body = body
    this.mesh = mesh.clone()
    this.rounds = body.rounds ? new ProjectilesModel(body, { round: roundMesh, flash: barrelFlashes.cannon }) : null
    this.aim = body.rounds ? aimsAtTarget(this.mesh, body) : null
    this.seenAlive = body.alive
    import('/core3d/Particles.js').then(particles => {
      this.particles = particles
      if (!chimney) return
      this.chimney = new particles.BigSmoke()
      this.mesh.add(this.chimney.mesh)
      this.chimney.mesh.position.set(chimney[0], chimney[1], 0)
    })
    this.fireBelow = -body.size.height * (.75 + random() * .25)
    this.origin = origin
    this.smoky = random() < smokyChance
    this.place()
  }

  place() {
    const { body, mesh } = this
    mesh.position.set(body.x, body.y - body.size.height * (.5 - this.origin), body.z)
  }

  /** The rounds of the tower's gun fly in the world, beside the building. */
  syncRounds(dt) {
    if (!this.rounds) return
    if (!this.rounds.mesh.parent) this.mesh.parent?.add(this.rounds.mesh)
    this.rounds.update(dt)
  }

  update(dt, t) {
    const { body, particles } = this
    this.place()
    if (body.dead && !this.fire && particles) {
      this.fire = this.smoky ? new particles.BigSmoke() : new particles.Fire()
      this.mesh.add(this.fire.mesh)
      this.fire.mesh.position.y += body.size.height * .5
    }
    this.fire?.update(dt, t, { min: this.fireBelow, max: 0 })
    this.chimney?.update(dt, t, { min: -body.size.height, max: 0 })
    this.syncRounds(dt)
    if (body.alive) this.aim?.update(dt)
  }

  end() {
    this.rounds?.mesh.removeFromParent()
  }
}
