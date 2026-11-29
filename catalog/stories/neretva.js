import TrenchSoldier, * as trenchSoldierModule from '/core/gameplay/bodies/soldiers/TrenchSoldier.js'
import TrenchSoldierSprite from '/core/actor/soldiers/TrenchSoldierSprite.js'
import chetnikArt, { germanTrenchArt } from '/core/actor/soldiers/frontStandingArt.js'
import scales from '../scales.js'

/** The free-standing figure uses the same body as a soldier behind a trench. */
const trench = faction => stage => {
  const body = new TrenchSoldier({ x: stage.width / 2 / stage.projection.pxPerMeter })
  stage.add(body, new TrenchSoldierSprite(body, { faction, projection: stage.projection, camera: stage }))
  return body
}

const game = 'Neretva, Otpisani'

export const soldiers = [
  { id: 'nemac-u-rovu', art: germanTrenchArt, catalogGroup: ['Vojnici', 'Nemci'], name: 'Rovovski strelac', game, pxPerMeter: scales.front, block: trenchSoldierModule, create: trench('nemci') },
  { id: 'cetnik-strelac', art: chetnikArt, aliases: ['cetnik-u-rovu'], catalogGroup: ['Vojnici', 'Četnici'], name: 'Strelac', game, pxPerMeter: scales.front, block: trenchSoldierModule, create: trench('cetnici') },
]
