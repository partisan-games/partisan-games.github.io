import { gameTitles } from '/games.js'
import SideSoldier, * as sideSoldierModule from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import SideSoldierSprite from '/core/actor/soldiers/SideSoldierSprite.js'
import { yawOf } from './helpers.js'
import { germanTrenchViews } from '/core/actor/soldiers/frontStandingArt.js'
import scales from '../scales.js'

const game = gameTitles('neretva', 'otpisani')

export const soldiers = [
  { id: 'nemac-u-rovu', art: germanTrenchViews.front, artViews: germanTrenchViews, name: 'Pešadijski strelac (rov)', game, pxPerMeter: scales.front, block: sideSoldierModule,
    lookLabel: 'Pogled', looks: [
      { id: 'spreda', name: 'Spreda', value: 'front' },
      { id: 'bocno', name: 'Bočno', value: 'side' },
    ],
    create(stage, way, view = 'front') {
      const kind = { ...sideSoldierModule.sideSoldiers.germanInfantry, kneel: undefined }
      const body = new SideSoldier({ kind, x: stage.width / 2 / stage.projection.pxPerMeter, y: kind.size.height / 2,
        yaw: yawOf(way), targets: [stage.dummy], clock: stage.session.clock })
      stage.add(body, new SideSoldierSprite(body, { art: germanTrenchViews[view], projection: stage.projection, camera: stage }))
      return body
    } },

]
