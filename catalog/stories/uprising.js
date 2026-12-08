import { gameTitles } from '/games.js'
import { partisanMixed, italianField } from '/core/actor/uniforms.js'
import { separateModels } from './catalogEntries.js'
import { playerControls } from '../playerControls.js'
import CannonKeys from '/core/gameplay/controllers/CannonKeys.js'
import { leftPlayerKeys } from '/core/io/keys.js'
import FieldGun, * as fieldGunModule from '/core/gameplay/bodies/artillery/FieldGun.js'
import Mortar, * as mortarModule from '/core/gameplay/bodies/artillery/Mortar.js'
import CannonCrew, * as crewModule from '/core/gameplay/bodies/soldiers/CannonCrew.js'
import SideSoldier, * as sideSoldierModule from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import FlagBearer, * as bearerModule from '/core/gameplay/bodies/soldiers/FlagBearer.js'
import FieldGunSprite from '/core/actor/artillery/FieldGunSprite.js'
import MortarSprite from '/core/actor/artillery/MortarSprite.js'
import MortarCrewSprite, { mortarCrewArt } from '/core/actor/soldiers/MortarCrewSprite.js'
import CannonCrewSprite from '/core/actor/soldiers/CannonCrewSprite.js'
import SideSoldierSprite from '/core/actor/soldiers/SideSoldierSprite.js'
import { partisanMovement } from '/core/actor/actionArt.js'
import FlagBearerSprite from '/core/actor/soldiers/FlagBearerSprite.js'
import * as fighterModule from '/core/gameplay/bodies/aircraft/Fighter.js'
import PictureAircraftSprite, { aircraftPictures } from '/core/actor/aircraft/PictureAircraftSprite.js'
import { yawOf, levelFighter, walksAndRuns } from './helpers.js'
import uprisingArt, { italianRiflemanViews } from '/core/actor/uprisingArt.js'
import flagBearerArt from '/core/actor/soldiers/flagBearerArt.js'
import scales from '../scales.js'
import modelStatistics from '/data/modelStatistics.json' with { type: 'json' }
import { italianRifleman02Views } from './italianRifleman02Art.js'
import { italianRifleman04Views } from './italianRifleman04Art.js?alpha=collar3'
import { partisanWomanRifle, partisanWomanCape, partisanWomanDrvar } from '/core/actor/soldiers/partisanWomenArt.js'

/** Ustanak draws its battle at 40 px a metre, where a man is 1.8 m tall. */
const pxPerMeter = scales.side

/** The middle of the stage in metres, facing `way`, and what the views draw with. */
const placed = (stage, way) => ({ x: stage.width / 2 / stage.projection.pxPerMeter, yaw: yawOf(way) })
/** The middle of the stage, facing `way`, with a soldier of `kind` standing on the ground. */
const standing = (stage, way, kind) => ({ ...placed(stage, way), y: kind.size.height / 2 })
const views = stage => ({ projection: stage.projection, camera: stage })

/** Puts `body` and its view on the stage and gives the body back. */
const put = (stage, body, view) => {
  stage.add(body, view)
  return body
}

/** The game's skirmisher standing at rest, so the catalogue shows both his postures; the level keeps him kneeling. */
const skirmisher = (stage, way, italian = false, view = 'side') => {
  const { skirmisher: original } = sideSoldierModule.sideSoldiers
  const kind = { ...original, kneel: { ...original.kneel, rests: false } }
  const body = new SideSoldier({ kind, ...standing(stage, way, kind) })
  return put(stage, body, new SideSoldierSprite(body, { art: italian ? italianRiflemanViews[view] : partisanMovement, ...views(stage) }))
}

const bearer = (stage, way, italian) => {
  const body = new FlagBearer({ kind: bearerModule.bearerKinds[italian ? 'italian' : 'partisan'], ...placed(stage, way) })
  return put(stage, body, new FlagBearerSprite(body, { italian, flagTime: () => stage.session.clock.now, ...views(stage) }))
}

const crew = (stage, way, italian) => {
  const body = new CannonCrew(placed(stage, way))
  return put(stage, body, new CannonCrewSprite(body, { italian, ...views(stage) }))
}

/** A gun in the middle, aimed and fired on the left player's keys, whose shots hit the stand-in; both armies' guns are drawn alike. */
const gun = (stage, way) => {
  const body = new FieldGun({ ...placed(stage, way), targets: [stage.dummy] })
  body.physical = modelStatistics['schneider-155']
  playerControls(stage, () => new CannonKeys(body, { keyboard: stage.keyboard, keys: leftPlayerKeys }))
  return put(stage, body, new FieldGunSprite(body, views(stage)))
}

/** A mortar in the middle, aimed and fired as the gun is, whose bombs hit the stand-in; both armies' mortars are alike. */
const mortarPiece = (stage, way) => {
  const body = new Mortar({ ...placed(stage, way), targets: [stage.dummy] })
  body.physical = modelStatistics['mortar-81']
  playerControls(stage, () => new CannonKeys(body, { keyboard: stage.keyboard, keys: leftPlayerKeys }))
  return put(stage, body, new MortarSprite(body, views(stage)))
}

const mortarCrew = (stage, way, italian) => {
  const body = new CannonCrew(placed(stage, way))
  return put(stage, body, new MortarCrewSprite(body, { italian, ...views(stage) }))
}

/** The partisan and the Italian look of a block, named as its story says them. */
const armies = (partisan, italian) => [
  { id: partisan, name: partisan[0].toUpperCase() + partisan.slice(1), value: false },
  { id: italian, name: italian[0].toUpperCase() + italian.slice(1), value: true },
]

const game = gameTitles('uprising')
const mortarGame = 'Ustanak, proba sa minobacačima'

/** An Italian fighter, ready for any level: it flies, fires its guns at the stand-in, is hit, burns and falls. */
const plane = name => (stage, way) => levelFighter(stage, way, { kind: fighterModule.fighterKinds[name],
  view: (body, views) => new PictureAircraftSprite(body, { picture: aircraftPictures[name], ...views }) })

export const aircraft = [
  { id: 'fiat-cr42', name: 'Fiat CR.42', game, pxPerMeter, way: -1, block: fighterModule, create: plane('fiatCr42') },
  { id: 'imam-ro57', name: 'IMAM Ro.57', game, pxPerMeter, way: -1, block: fighterModule, create: plane('imamRo57') },
]

export const soldiers = [
  { id: 'italijanski-strelac-04', name: 'Pešadijski strelac (04)', game: 'Kandidat — jednostavniji piksel art sa crnom konturom',
    pxPerMeter, way: 1, block: sideSoldierModule,
    art: italianRifleman04Views.side, artViews: italianRifleman04Views, looks: [
      { id: 'bocno', name: 'Bočno', value: 'side' },
      { id: 'spreda', name: 'Spreda', value: 'front' },
    ],
    create(stage, way, view = 'side') {
      const kind = { ...sideSoldierModule.sideSoldiers.germanInfantry,
        kneel: { rise: .6, pace: .5 },
        weapon: { ...sideSoldierModule.sideSoldiers.germanInfantry.weapon, ahead: true, bullets: view === 'side',
          muzzle: { level: { ahead: .80, above: .54 } }, shots: { straight: { x: 10, y: .54 } } } }
      const body = new SideSoldier({ kind, ...placed(stage, way), y: kind.size.height / 2, targets: [stage.dummy] })
      return put(stage, body, new SideSoldierSprite(body, { art: italianRifleman04Views[view], ...views(stage) }))
    } },
  { id: 'italijanski-strelac-02', name: 'Pešadijski strelac (02)', game: 'Kandidat — novi piksel art',
    pxPerMeter, way: 1, block: sideSoldierModule,
    art: italianRifleman02Views.side, artViews: italianRifleman02Views, looks: [
      { id: 'bocno', name: 'Bočno', value: 'side' },
      { id: 'spreda', name: 'Spreda', value: 'front' },
    ],
    create(stage, way, view = 'side') {
      const kind = { ...sideSoldierModule.sideSoldiers.germanInfantry,
        kneel: { rise: .6, pace: .5 },
        weapon: { ...sideSoldierModule.sideSoldiers.germanInfantry.weapon, ahead: true, bullets: view === 'side',
          muzzle: { level: { ahead: .99, above: .43 } }, shots: { straight: { x: 10, y: .43 } } } }
      const body = new SideSoldier({ kind, ...placed(stage, way), y: kind.size.height / 2, targets: [stage.dummy] })
      return put(stage, body, new SideSoldierSprite(body, { art: italianRifleman02Views[view], ...views(stage) }))
    } },
  { id: 'partizanski-strelac', art: partisanMovement, name: 'Strelac', game, pxPerMeter, way: 1, block: sideSoldierModule, create: skirmisher },
  { id: 'partizanka-03', name: 'Partizanka', game: gameTitles('franjo-kluz'),
    art: partisanWomanRifle, pxPerMeter, way: 1, block: sideSoldierModule,
    create(stage, way) {
      const { skirmisher: original } = sideSoldierModule.sideSoldiers
      const kind = { ...original, kneel: { ...original.kneel, rests: false } }
      const body = new SideSoldier({ kind, ...standing(stage, way, kind) })
      return put(stage, body, new SideSoldierSprite(body, { art: partisanWomanRifle, ...views(stage) }))
    } },
  { id: 'partizanka-ogrtac', name: 'Partizanka (ogrtač)', game: 'Kandidat — maskirni ogrtač i automat prema ilustraciji',
    art: partisanWomanCape, pxPerMeter, way: 1, block: sideSoldierModule,
    create(stage, way) {
      const { skirmisher: original, germanGunner: gunner } = sideSoldierModule.sideSoldiers
      const kind = { ...original, kneel: { ...original.kneel, rests: false },
        weapon: { ...gunner.weapon, firearm: undefined, bullets: false, waits: true } }
      const body = new SideSoldier({ kind, ...standing(stage, way, kind) })
      return put(stage, body, new SideSoldierSprite(body, { art: partisanWomanCape, ...views(stage) }))
    } },
  { id: 'partizanka-drvar', name: 'Partizanka (Drvar)', game: gameTitles('neretva', 'trieste'),
    art: partisanWomanDrvar, pxPerMeter, way: 1, block: sideSoldierModule,
    create(stage, way) {
      const { skirmisher: original } = sideSoldierModule.sideSoldiers
      const kind = { ...original, kneel: { ...original.kneel, rests: false },
        weapon: { ...sideSoldierModule.sideGun('sten'), bullets: false, waits: true } }
      const body = new SideSoldier({ kind, ...standing(stage, way, kind) })
      walksAndRuns(body, { walk: kind.speed, run: 3.5 })
      return put(stage, body, new SideSoldierSprite(body, { art: partisanWomanDrvar, ...views(stage) }))
    } },
  { id: 'italijanski-strelac', art: italianRiflemanViews.side, name: 'Pešadijski strelac', game, pxPerMeter, way: -1, block: sideSoldierModule,
    artViews: italianRiflemanViews, looks: [
      { id: 'bocno', name: 'Bočno', value: 'side' },
      { id: 'spreda', name: 'Spreda', value: 'front' },
    ],
    create(stage, way, view = 'side') {
      return skirmisher(stage, way, true, view)
    } },
  { id: 'zastavnik', art: flagBearerArt.partisan, name: 'Zastavnik', game, pxPerMeter, way: 1, looks: armies('partizanski', 'italijanski'), block: bearerModule, create: bearer,
    modelNames: { partizanski: 'Zastavnik', italijanski: 'Pešadijski zastavnik' } },
  { id: 'posada-topa', art: uprisingArt.partisanCrew, name: 'Posada topa', game, pxPerMeter, way: 1, looks: armies('partizanska', 'italijanska'), block: crewModule, create: crew,
    modelNames: { partizanska: 'Posada topa', italijanska: 'Posada topa' } },
  { id: 'posada-minobacaca', art: mortarCrewArt, name: 'Posada minobacača', game: mortarGame, pxPerMeter, way: 1, looks: armies('partizanska', 'italijanska'),
    block: crewModule, create: mortarCrew,
    modelNames: { partizanska: 'Posada minobacača', italijanska: 'Posada minobacača' } },
].flatMap(story => story.looks && !story.artViews ? separateModels(story).map((model, index) => ({ ...model,
  uniform: story.id === 'zastavnik' ? (index ? italianField : partisanMixed)
    : { ...(index ? italianField : partisanMixed), branch: 'Artiljerija' },
  art: story.id === 'zastavnik' ? flagBearerArt[index ? 'italian' : 'partisan']
    : story.id === 'posada-topa' ? uprisingArt[index ? 'italianCrew' : 'partisanCrew'] : story.art,
})) : [story])

export const artillery = [
  { id: 'ustanak-top', name: 'Schneider 155', game, pxPerMeter, way: 1, block: fieldGunModule, create: gun },
  { id: 'minobacac-81', name: 'Minobacač 81', game: mortarGame, pxPerMeter, way: 1, block: mortarModule, create: mortarPiece },
]
