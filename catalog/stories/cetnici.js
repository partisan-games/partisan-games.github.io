import { gameTitles } from '/games.js'
import SideSoldier, * as sideSoldierModule from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import FrontSoldier, * as frontSoldierModule from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import SideSoldierSprite from '/core/actor/soldiers/SideSoldierSprite.js'
import FrontSoldierSprite from '/core/actor/soldiers/FrontSoldierSprite.js'
import { clipSeconds } from '/core/actor/atlasFrame.js'
import { chetnikRiflemanViews, chetnikAssaultViews, chetnikGunnerViews } from '/core/actor/soldiers/cetnikArt.js'
import { kerovicViews, kerovicUniformViews } from '/core/actor/soldiers/kerovicArt.js'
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
    { id: 'spreda', name: 'Spreda', value: 'front', block: frontSoldierModule },
  ],
  create: (stage, way, view = 'side') => (view === 'front' ? frontChetnik(artViews.front)
    : sideChetnik(kind, artViews.side))(stage, way),
})

const story = { game: 'Katalog', block: sideSoldierModule, pxPerMeter: scales.side, way: 1 }

/** The catalogue's explicit pace choice survives a hit and later movement commands. */
class KerovicPreviewSprite extends SideSoldierSprite {
  get movement() {
    if (this.body.state !== 'move') return super.movement
    const name = this.body.pace ?? 'walk'
    const stride = name === 'run' ? 1.6 : this.art.stride
    return { name, time: this.walked / stride * this.seconds(name) }
  }
}

const kerovicStory = (id, name, artViews) => ({
  ...story, id, name, art: artViews.side, artViews, lookLabel: 'Pogled',
  looks: [
    { id: 'bocno', name: 'Bočno', value: 'side' }, { id: 'spreda', name: 'Spreda', value: 'front' },
  ],
  create(stage, way, view = 'side') {
    const art = artViews[view]
    const { muzzle } = art.clips.attack
    const kind = { size: { length: .9, height: 1.8, width: .43 }, speed: 1.4,
      weapon: { ...sideSoldierModule.sideGun(art.firearm), ahead: true, bullets: art.view !== 'front',
        muzzle: { level: { ahead: (muzzle.x - art.anchor.x) / 100, above: (art.anchor.y - muzzle.y) / 100 - .9 } },
        shots: { straight: { x: 10, y: 0 } } } }
    const body = new SideSoldier({ kind, x: middle(stage), y: .9, yaw: yawOf(way), targets: [stage.dummy] })
    body.acts = ['walk', 'run']
    body.act = name => {
      if (!body.alive || !body.acts.includes(name)) return
      body.pace = name
      body.speed = name === 'run' ? 4 : 1.4
      body.setState('move')
    }
    stage.add(body, new KerovicPreviewSprite(body, { art, ...views(stage) }))
    return body
  },
})

export const soldiers = [
  kerovicStory('kerovic', 'Kerović', kerovicViews),
  kerovicStory('kerovic-uniforma', 'Kerović u uniformi', kerovicUniformViews),
  bothViews({ ...story, id: 'cetnik-jurisnik', name: 'Jurišnik' }, sideSoldiers.chetnikAssault, chetnikAssaultViews),
  bothViews({ ...story, id: 'cetnik-mitraljezac', name: 'Puškomitraljezac' }, sideSoldiers.chetnikGunner, chetnikGunnerViews),
  { id: 'cetnik-strelac', art: chetnikRiflemanViews.front, artViews: chetnikRiflemanViews, name: 'Strelac (šajkača)', game: gameTitles('neretva', 'otpisani'), pxPerMeter: scales.front, block: frontSoldierModule,
    lookLabel: 'Pogled', looks: [
      { id: 'spreda', name: 'Spreda', value: 'front' },
      { id: 'bocno', name: 'Bočno', value: 'side', block: sideSoldierModule },
    ],
    create(stage, way, view = 'front') {
      if (view === 'front') {
        const body = new FrontSoldier({ ...frontSoldierModule.trenchSoldier, x: middle(stage),
          y: frontSoldierModule.frontSoldier.size.height / 2, firearm: chetnikRiflemanViews.front.firearm })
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
