import SideSoldier, * as sideSoldierModule from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import SideSoldierSprite from '/core/actor/soldiers/SideSoldierSprite.js'
import { yawOf } from './helpers.js'
import { riflemanViews, sentryViews, submachineViews, coveredGunnerViews } from '/core/actor/soldiers/frontEnemyArt.js'
import scales from '../scales.js'

/** The catalogue holds an automatic burst for two seconds before lowering the weapon. */
class AutomaticInfantryPreview extends SideSoldier {
  update(dt) {
    super.update(dt)
    if (this.state === 'attack' && this.stateTime >= 2) this.setState('idle')
  }
}

/** One identity, its combat views, front and, where drawn, side, and the same body and gait for either view. */
function infantryWithViews(id, name, artViews, Soldier = SideSoldier) {
  return {
    id, name, art: artViews.front, artViews,
    way: 1, block: sideSoldierModule, pxPerMeter: scales.front,
    ...artViews.side && { looks: [
      { id: 'spreda', name: 'Spreda', value: 'front' },
      { id: 'bocno', name: 'Bočno', value: 'side' },
    ] },
    create(stage, way, view = 'front') {
      const infantry = sideSoldierModule.sideSoldiers.germanInfantry
      const kind = { ...infantry, kneel: undefined, weapon: { ...infantry.weapon, ...sideSoldierModule.sideGun(artViews.front.firearm) } }
      const body = new Soldier({ kind, x: stage.width / 2 / stage.projection.pxPerMeter, y: kind.size.height / 2,
        yaw: yawOf(way), targets: [stage.dummy], clock: stage.session.clock })
      stage.add(body, new SideSoldierSprite(body, { art: artViews[view], projection: stage.projection, camera: stage }))
      return body
    },
  }
}

const occupiers = {
  rifleman: infantryWithViews('otpisani-strelac', 'Lovački strelac', riflemanViews),
  sentry: infantryWithViews('otpisani-strazar', 'Lovački strelac (šinjel)', sentryViews),
  submachineGunner: infantryWithViews('otpisani-automatar', 'Lovački mitraljezac', submachineViews, AutomaticInfantryPreview),
  machineGunner: infantryWithViews('otpisani-mitraljezac', 'Lovački mitraljezac (oprtač)', coveredGunnerViews,
    AutomaticInfantryPreview),
}

/** The occupiers of Belgrade, each one story. */
export const soldiers = Object.values(occupiers)
