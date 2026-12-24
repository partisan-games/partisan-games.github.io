import SideSoldier, * as sideSoldierModule from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import SideSoldierSprite from '/core/actor/soldiers/SideSoldierSprite.js'
import { partisanArt } from '/core/actor/soldiers/reinforcementArt.js'
import courierArt from '/core/actor/soldiers/courierArt.js'
import { yawOf } from './helpers.js'
import scales from '../scales.js'

export const soldiers = [
  ['runner', 'partizanski-strelac-trk', 'Strelac (trk)', scales.side],
  ['lmg', 'partizanski-puskomitraljezac', 'Puškomitraljezac', scales.side],
  ['loader', 'aerodromska-posada', 'Nosač', scales.side],
].map(([role, id, name, pxPerMeter]) => ({ id, art: partisanArt[role], name, pxPerMeter, block: sideSoldierModule, way: 1,
  create(stage, way) {
    const body = new SideSoldier({ kind: sideSoldierModule.sideSoldiers[role], role, x: stage.width / 2 / stage.projection.pxPerMeter, y: .9,
      yaw: yawOf(way), targets: [stage.dummy] })
    const view = new SideSoldierSprite(body, { art: partisanArt[role], projection: stage.projection, camera: stage })
    stage.add(body, view)
    return body
  } })).concat({
  id: 'partizanski-kurir', art: courierArt, name: 'Kurir', pxPerMeter: scales.side,
  way: 1, block: sideSoldierModule,
  create(stage, way) {
    const kind = sideSoldierModule.sideSoldiers.courier
    const body = new SideSoldier({ kind, x: stage.width / 2 / stage.projection.pxPerMeter,
      y: kind.size.height / 2, yaw: yawOf(way), clock: stage.session.clock, targets: [stage.dummy] })
    stage.add(body, new SideSoldierSprite(body, { art: courierArt, projection: stage.projection, camera: stage }))
    return body
  },
})
