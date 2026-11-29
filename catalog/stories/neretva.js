import FrontSoldier, * as frontSoldierModule from '/core/gameplay/bodies/soldiers/FrontSoldier.js'
import FrontSoldierSprite from '/core/actor/soldiers/FrontSoldierSprite.js'
import { germanTrenchArt, chetnikTrenchArt } from '/core/actor/soldiers/frontStandingArt.js'
import scales from '../scales.js'

/** The free-standing figure uses the same body as a soldier behind a trench. */
const trench = faction => stage => {
  const body = new FrontSoldier({ ...frontSoldierModule.trenchSoldier, x: stage.width / 2 / stage.projection.pxPerMeter })
  stage.add(body, new FrontSoldierSprite(body, { art: faction === 'nemci' ? germanTrenchArt : chetnikTrenchArt, projection: stage.projection, camera: stage }))
  return body
}

const game = 'Neretva, Otpisani'

export const soldiers = [
  { id: 'nemac-u-rovu', art: germanTrenchArt, catalogGroup: ['Vojnici', 'Nemci'], name: 'Rovovski strelac', game, pxPerMeter: scales.front, block: frontSoldierModule, create: trench('nemci') },
  { id: 'cetnik-strelac', art: chetnikTrenchArt, aliases: ['cetnik-u-rovu'], catalogGroup: ['Vojnici', 'Četnici'], name: 'Strelac', game, pxPerMeter: scales.front, block: frontSoldierModule, create: trench('cetnici') },
]
