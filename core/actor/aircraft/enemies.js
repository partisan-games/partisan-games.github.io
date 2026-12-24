import Fighter from '/core/gameplay/bodies/aircraft/Fighter.js'
import DiveBomber from '/core/gameplay/bodies/aircraft/DiveBomber.js'
import LevelBomber from '/core/gameplay/bodies/aircraft/LevelBomber.js'
import Scout from '/core/gameplay/bodies/aircraft/Scout.js'
import GunCarrier, { gunCarrierKinds } from '/core/gameplay/bodies/vehicles/GunCarrier.js'
import PictureAircraftSprite, { aircraftPictures } from '/core/actor/aircraft/PictureAircraftSprite.js'
import FighterSprite from '/core/actor/aircraft/FighterSprite.js'
import DiveBomberSprite from '/core/actor/aircraft/DiveBomberSprite.js'
import GunCarrierSprite, { gunCarrierPictures } from '/core/actor/vehicles/GunCarrierSprite.js'

/** Each kind of enemy plane: its body and how it is drawn. */
const aircraft = {
  diveBomber: { Body: DiveBomber, view: (body, views) => new DiveBomberSprite(body, views) },
  bomber: { Body: LevelBomber, view: (body, views) => new PictureAircraftSprite(body, { picture: aircraftPictures.he111, ...views }) },
  scout: { Body: Scout, view: (body, views) => new PictureAircraftSprite(body, { picture: aircraftPictures.storch, ...views }) },
  fighter: { Body: Fighter, view: (body, views) => new FighterSprite(body, views) },
}

/**
 * An enemy plane of `kind`, the Ju 87 (`diveBomber`), He 111 (`bomber`), Storch (`scout`) or Bf 109 (`fighter`): its
 * body made with `options` and its view drawn with `views`, the same in every game that sends it.
 */
export function makeAircraft(kind, options, views) {
  const { Body, view } = aircraft[kind]
  const body = new Body(options)
  return { body, view: view(body, views) }
}

/** A German gun carrier of `kind`, one of `gunCarrierKinds`: its body made with `options` and its view with `views`. */
export function makeGunCarrier(kind, options, views) {
  const body = new GunCarrier({ ...options, kind: gunCarrierKinds[kind] })
  return { body, view: new GunCarrierSprite(body, { picture: gunCarrierPictures[kind], ...views }) }
}
