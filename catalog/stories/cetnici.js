import SideSoldier, * as sideSoldierModule from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import FrontSoldier, * as frontSoldierModule from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import SideSoldierSprite from '/core/actor/soldiers/SideSoldierSprite.js'
import FrontSoldierSprite from '/core/actor/soldiers/FrontSoldierSprite.js'
import { clipSeconds } from '/core/actor/atlasFrame.js'
import { chetnikRiflemanViews, chetnikAssaultViews, chetnikGunnerViews } from '/core/actor/soldiers/cetnikArt.js'
import { yawOf } from './helpers.js'
import scales from '../scales.js'

const { sideSoldiers } = sideSoldierModule
const middle = stage => stage.width / 2 / stage.projection.pxPerMeter
const views = stage => ({ projection: stage.projection, camera: stage })

/** A Chetnik of `kind` seen from the side, drawn from `art`; his bullets hit the stand-in. */
const sideChetnik = (kind, art) => (stage, way) => {
  const body = new SideSoldier({ kind, x: middle(stage), y: kind.size.height / 2, yaw: yawOf(way), targets: [stage.dummy] })
  stage.add(body, new SideSoldierSprite(body, { art, ...views(stage) }))
  return body
}

/** The same Chetnik seen from the front, firing as often as his `art` draws a shot. */
const frontChetnik = art => (stage, way) => {
  const body = new FrontSoldier({ x: middle(stage), y: .9, yaw: yawOf(way), shotInterval: clipSeconds(art.clips.attack) })
  stage.add(body, new FrontSoldierSprite(body, { art, ...views(stage) }))
  return body
}

/** A Chetnik drawn in both views, chosen as a look of one story. */
const bothViews = (story, kind, artViews) => ({ ...story, art: artViews.side, artViews, lookLabel: 'Pogled',
  looks: [
    { id: 'bocno', name: 'Bočno', value: 'side' },
    { id: 'spreda', name: 'Spreda', value: 'front', block: frontSoldierModule, aliases: [`${story.id}-spreda`] },
  ],
  create: (stage, way, view = 'side') => (view === 'front' ? frontChetnik(artViews.front)
    : sideChetnik(kind, artViews.side))(stage, way),
})

const story = { catalogGroup: ['Vojnici', 'Četnici'], game: 'Katalog', block: sideSoldierModule, pxPerMeter: scales.side, way: 1 }

export const soldiers = [
  bothViews({ ...story, id: 'cetnik-jurisnik', name: 'Jurišnik' }, sideSoldiers.chetnikAssault, chetnikAssaultViews),
  bothViews({ ...story, id: 'cetnik-mitraljezac', name: 'Puškomitraljezac' }, sideSoldiers.chetnikGunner, chetnikGunnerViews),
  { id: 'cetnik-strelac', art: chetnikRiflemanViews.front, artViews: chetnikRiflemanViews,
    catalogGroup: ['Vojnici', 'Četnici'], name: 'Strelac (šajkača)', game: 'Neretva, Otpisani', pxPerMeter: scales.front, block: frontSoldierModule,
    lookLabel: 'Pogled', looks: [
      { id: 'spreda', name: 'Spreda', value: 'front', aliases: ['cetnik-u-rovu'] },
      { id: 'bocno', name: 'Bočno', value: 'side', block: sideSoldierModule, aliases: ['cetnik-strelac-bocno'] },
    ],
    create(stage, way, view = 'front') {
      if (view === 'front') {
        const body = new FrontSoldier({ ...frontSoldierModule.trenchSoldier, x: middle(stage) })
        stage.add(body, new FrontSoldierSprite(body, { art: chetnikRiflemanViews.front, ...views(stage) }))
        return body
      }
      const kind = sideSoldierModule.sideSoldiers.chetnikRifleman
      const body = new SideSoldier({ kind, x: stage.width / 2 / stage.projection.pxPerMeter, y: kind.size.height / 2,
        yaw: yawOf(way), targets: [stage.dummy] })
      stage.add(body, new SideSoldierSprite(body, { art: chetnikRiflemanViews.side, projection: stage.projection, camera: stage }))
      return body
    } },
]
