import Crew, { memberHealth, soleGunner } from '/core3d/actor/artillery/Crew.js'
import { defenders, defenderFaces } from './defenders.js'

/** One German serves each gun (owner): a rifleman of the defenders' body and faces. */
const fall = 'Rifle Death'

/** The gunner of `gun` on its `visual`: braced as it fires, he falls once it is destroyed. */
export default class GunCrew {
  constructor(gun, visual, scene) {
    const { model, dress } = defenderFaces()(defenders.rifle)
    this.crew = new Crew(visual, { positions: [{ ...soleGunner, look: { model, dress } }], fallModel: model, fall })
    Object.assign(this, { gun, scene, shots: gun.shotsFired })
  }

  update(dt) {
    const { crew, gun } = this
    if (gun.shotsFired > this.shots) crew.brace()
    this.shots = gun.shotsFired
    for (const member of crew.members)
      if (gun.dead && member.health.alive) crew.hit(member, memberHealth, this.scene)
    crew.update(dt, 0)
  }
}
