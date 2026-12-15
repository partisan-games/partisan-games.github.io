import SideSoldier, * as sideSoldierModule from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import SideSoldierSprite from '/core/actor/soldiers/SideSoldierSprite.js'
import { chetnikAssaultViews, chetnikGunnerViews, chetnikRiflemanViews } from '/core/actor/soldiers/cetnikArt.js'
import { kerovicUniformViews } from '/core/actor/soldiers/kerovicArt.js'
import { kerovicIdleViews as kerovicViews, kerovicUniformIdleViews } from './kerovicIdleArt.js'
import { sajkacaIdleViews } from './sajkacaIdleArt.js'
import { walksAndRuns, yawOf } from './helpers.js'
import scales from '../scales.js'

const { sideSoldiers } = sideSoldierModule
const middle = stage => stage.width / 2 / stage.projection.pxPerMeter
const views = stage => ({ projection: stage.projection, camera: stage })

/**
 * A Chetnik of `kind` drawn from `art`, the same soldier in either view; seen from the side his bullets hit the
 * stand-in, seen from the front he fires at the viewer, with no bullets across the view.
 */
const chetnik = (kind, art) => (stage, way) => {
  const weapon = { ...kind.weapon, bullets: art.view !== 'front' }
  const body = new SideSoldier({ kind: { ...kind, weapon }, x: middle(stage), y: kind.size.height / 2, yaw: yawOf(way),
    targets: [stage.dummy] })
  stage.add(body, new SideSoldierSprite(body, { art, ...views(stage) }))
  return body
}

/** A Chetnik drawn in both views, chosen as a look of one story. */
const bothViews = (story, kind, artViews) => ({ ...story, art: artViews.side, artViews,
  looks: [
    { id: 'bocno', name: 'Bočno', value: 'side' },
    { id: 'spreda', name: 'Spreda', value: 'front' },
  ],
  create: (stage, way, view = 'side') => chetnik(kind, artViews[view])(stage, way),
})

const story = { block: sideSoldierModule, pxPerMeter: scales.side, way: 1 }

/** The Chetnik of the Neretva trenches, the same soldier drawn by the shared view in either of his views. */
const trenchChetnik = {
  ...story, id: 'cetnik-rov', name: 'Strelac (rov)', art: chetnikRiflemanViews.front, artViews: chetnikRiflemanViews,
  looks: [
    { id: 'spreda', name: 'Spreda', value: 'front' },
    { id: 'bocno', name: 'Bočno', value: 'side' },
  ],
  create: (stage, way, view = 'front') => chetnik(sideSoldiers.chetnikRifleman, chetnikRiflemanViews[view])(stage, way),
}

const kerovicStory = (id, name, artViews) => ({
  ...story, id, name, art: artViews.side, artViews,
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
    walksAndRuns(body, { walk: kind.speed, run: 4 })
    stage.add(body, new SideSoldierSprite(body, { art, ...views(stage) }))
    return body
  },
})

export const soldiers = [
  kerovicStory('kerovic', 'Kerović', kerovicViews),
  kerovicStory('kerovic-uniforma', 'Kerović u uniformi', kerovicUniformViews),
  kerovicStory('kerovic-uniforma-02', 'Kerović u uniformi (02)', kerovicUniformIdleViews),
  trenchChetnik,
  bothViews({ ...story, id: 'cetnik-strelac', name: 'Strelac (šajkača)' }, sideSoldiers.chetnikRifleman, sajkacaIdleViews),
  bothViews({ ...story, id: 'cetnik-jurisnik', name: 'Jurišnik' }, sideSoldiers.chetnikAssault, chetnikAssaultViews),
  bothViews({ ...story, id: 'cetnik-mitraljezac', name: 'Puškomitraljezac' }, sideSoldiers.chetnikGunner, chetnikGunnerViews),
]
