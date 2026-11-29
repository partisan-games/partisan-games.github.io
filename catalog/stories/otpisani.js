import FrontSoldier, * as frontSoldierModule from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import FrontSoldierSprite from '/core/actor/soldiers/FrontSoldierSprite.js'
import enemyKinds from '/core/gameplay/frontEnemyKinds.js'
import { yawOf } from './helpers.js'
import frontEnemyArt from '/core/actor/soldiers/frontEnemyArt.js'
import scales from '../scales.js'

// A long catalogue burst uses the game's body and view, then returns to cover.
class MachineGunnerPreview extends FrontSoldier {
  update(dt) {
    super.update(dt)
    if (this.state === 'attack' && this.stateTime >= 2) this.setState('idle')
  }
}

export const soldiers = [
  ['rifleman', 'otpisani-strelac', 'Ulični strelac'],
  ['sentry', 'otpisani-strazar', 'Stražar'],
  ['submachineGunner', 'otpisani-automatar', 'Ulični automatičar'],
  ['machineGunner', 'otpisani-mitraljezac', 'Ulični mitraljezac'],
].map(([kind, id, name]) => ({ id, name, art: frontEnemyArt[kind], game: 'Otpisani', way: 1, block: frontSoldierModule, pxPerMeter: scales.front,
  catalogGroup: ['Vojnici', 'Nemci'],
  create(stage, way) {
    const gunner = kind === 'machineGunner'
    const Soldier = gunner ? MachineGunnerPreview : FrontSoldier
    const body = new Soldier({ ...frontSoldierModule.occupier, x: stage.width / 2 / stage.projection.pxPerMeter, y: .9,
      yaw: yawOf(way), shotInterval: gunner ? 2.6 : enemyKinds[kind].shotInterval })
    stage.add(body, new FrontSoldierSprite(body, { art: frontEnemyArt[kind], projection: stage.projection, camera: stage,
      burst: gunner ? 2 : undefined }))
    return body
  } }))
