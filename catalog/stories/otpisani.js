import SideSoldier, * as sideSoldierModule from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import SideSoldierSprite from '/core/actor/soldiers/SideSoldierSprite.js'
import FrontSoldier, * as frontSoldierModule from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import FrontSoldierSprite from '/core/actor/soldiers/FrontSoldierSprite.js'
import enemyKinds from '/core/gameplay/frontEnemyKinds.js'
import { yawOf } from './helpers.js'
import frontEnemyArt, { sentryViews, submachineViews, coveredGunnerViews } from '/core/actor/soldiers/frontEnemyArt.js'
import scales from '../scales.js'

/** The catalogue holds an automatic burst for two seconds before lowering the weapon. */
class AutomaticInfantryPreview extends SideSoldier {
  update(dt) {
    super.update(dt)
    if (this.state === 'attack' && this.stateTime >= 2) this.setState('idle')
  }
}

/** One identity, its combat views and the same body and gait for either view. */
function infantryWithViews(id, name, artViews, { interval, Soldier = SideSoldier }) {
  return {
    id, name, art: artViews.front, artViews,
    game: 'Otpisani', way: 1, block: sideSoldierModule, pxPerMeter: scales.front,
    catalogGroup: ['Vojnici', 'Nemci'], lookLabel: 'Pogled',
    looks: [
      { id: 'spreda', name: 'Spreda', value: 'front' },
      { id: 'bocno', name: 'Bočno', value: 'side' },
    ],
    create(stage, way, view = 'front') {
      const infantry = sideSoldierModule.sideSoldiers.germanInfantry
      const kind = { ...infantry, kneel: undefined, weapon: { ...infantry.weapon, interval } }
      const body = new Soldier({ kind, x: stage.width / 2 / stage.projection.pxPerMeter, y: kind.size.height / 2,
        yaw: yawOf(way), targets: [stage.dummy], clock: stage.session.clock })
      stage.add(body, new SideSoldierSprite(body, { art: artViews[view], projection: stage.projection, camera: stage }))
      return body
    },
  }
}

const multiView = {
  sentry: infantryWithViews('otpisani-strazar', 'Lovački strelac (šinjel)', sentryViews, { interval: enemyKinds.sentry.shotInterval }),
  submachineGunner: infantryWithViews('otpisani-automatar', 'Lovački mitraljezac', submachineViews,
    { interval: frontEnemyArt.submachineGunner.burstShotInterval, Soldier: AutomaticInfantryPreview }),
  machineGunner: infantryWithViews('otpisani-mitraljezac', 'Lovački mitraljezac (oprtač)', coveredGunnerViews,
    { interval: frontEnemyArt.machineGunner.burstShotInterval, Soldier: AutomaticInfantryPreview }),
}

export const soldiers = [
  ['rifleman', 'otpisani-strelac', 'Lovački strelac'],
  ['sentry', 'otpisani-strazar', 'Lovački strelac (šinjel)'],
  ['submachineGunner', 'otpisani-automatar', 'Lovački mitraljezac'],
  ['machineGunner', 'otpisani-mitraljezac', 'Lovački mitraljezac (oprtač)'],
].map(([kind, id, name]) => multiView[kind] ?? ({ id, name, art: frontEnemyArt[kind], game: 'Otpisani', way: 1, block: frontSoldierModule, pxPerMeter: scales.front,
  catalogGroup: ['Vojnici', 'Nemci'],
  create(stage, way) {
    const body = new FrontSoldier({ ...frontSoldierModule.occupier, x: stage.width / 2 / stage.projection.pxPerMeter, y: .9,
      yaw: yawOf(way), shotInterval: enemyKinds[kind].shotInterval })
    stage.add(body, new FrontSoldierSprite(body, { art: frontEnemyArt[kind], projection: stage.projection, camera: stage }))
    return body
  } }))
