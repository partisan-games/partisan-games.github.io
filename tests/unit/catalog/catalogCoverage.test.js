import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { createPageElements } from '../helpers/dom.js'

/**
 * The folders whose every actor, a player or an enemy, has a story in the catalog, and the modules in each that
 * are not actors: a game's own rules and lists, base classes, data and helpers, and the backgrounds, effects and
 * items, which the catalog leaves out (owner's decision); still scenery has its own group, outside these folders.
 */
const folders = {
  'scenes/franjo-kluz': ['Main.js', 'missions.js', 'Airfield.js', 'ParallaxLayer.js', 'AirfieldGuard.js'],
  // a view is seen in the story of its body
  'core/actor/aircraft': ['AircraftPropellers.js', 'propellerArt.js', 'FighterSprite.js', 'DiveBomberSprite.js', 'PotezSprite.js',
    'TopViewSprite.js', 'FighterBomberSprite.js', 'AttackPlaneSprite.js', 'fighterBomberPlanes.js', 'PictureAircraftSprite.js', 'topAircraftArt.js',
    'aircraftDamage.js', 'AircraftGun.js', 'enemies.js'],
  'core/actor/artillery': ['GunCrew.js', 'crewArt.js', 'FlakSprite.js', 'FieldGunSprite.js', 'MortarSprite.js', 'AntiTankGunSprite.js', 'BunkerSprite.js',
    'ShoreMachineGunSprite.js', 'ShoreDestruction.js', 'shoreNestArt.js'],
  'core/actor/soldiers': ['courierArt.js', 'machineGunnerArt.js', 'SideSoldierSprite.js', 'CannonCrewSprite.js', 'MortarCrewSprite.js',
    'FlagBearerSprite.js', 'flagBearerArt.js', 'Flag.js', 'MachineGunnerSprite.js', 'grenadierArt.js',
    'frontAnimation.js', 'frontEnemyArt.js', 'frontStandingArt.js', 'cetnikArt.js', 'kerovicArt.js',
    'partisanWomenArt.js', 'actionArt.js', 'spriteArt.js', 'uniforms.js', 'reinforcementArt.js', 'uprisingArt.js', 'OpeningView.js'],
  // the vehicles crossing a street look as the Panzer III, the T-34-85 and the gun carriers already shown in the catalog,
  // whose stories also fell the commander and burn the vehicle out to its wreck (owner)
  'core/actor/vehicles': ['TankSprite.js', 'VehicleSprite.js', 'GunCarrierSprite.js', 'RoadVehicleSprite.js', 'roadVehicleArt.js',
    'CrossingVehicle.js', 'CrossingTank.js', 'CrossingArmoredCar.js', 'ReliefTank.js', 'battlefieldTankProfiles.js', 'tankLooks.js', 'vehicleArt.js'],
  // a bomber's guns are seen in the story of the fighter they fire at; what a plane strafes is a level's target, not
  // an atom with a look (owner); a plane flown freely is a way of flying, flown in First Partisan Wings, whose Potez 25 is
  // the catalog's
  'core/gameplay/bodies/aircraft': ['wreck.js', 'GunTurrets.js', 'planeStates.js', 'StrafedTarget.js', 'FreePlane.js'],
  'core/gameplay/bodies/artillery': ['ArtilleryPiece.js', 'CrewHealth.js'],
  // the Bunker game's machine gunner lies in the window of the house bunker, whose story shows him (owner's decision)
  'core/gameplay/bodies/soldiers': ['MachineGunner.js'],
  'core/gameplay/bodies/vehicles': ['CannonVehicle.js'],
  'scenes/trieste': ['Main.js', 'Route.js', 'Escort.js', 'startScreen.js', 'waves.js'],
  'scenes/solta': [
    'Main.js', 'Landing.js', 'Passengers.js', 'ShoreDefenses.js', 'SBoatEncounter.js', 'AirRaids.js', 'BoatCamera.js',
    'WaterEffects.js', 'Obala.js', 'coastlines.js', 'Minefield.js',
  ],
  'core/actor/boats': ['HullSprite.js', 'BoatSprite.js', 'SBoatSprite.js', 'PatrolBoatSprite.js', 'SinkingWreck.js', 'SeaMineSprite.js', 'sBoatArt.js', 'patrolBoatLooks.js'],
  'core/gameplay/bodies/boats': ['SeaMine.js'],
  'scenes/krupanj': ['Main.js', 'roundArt.js', 'Scenery.js'],
  'scenes/neretva': ['Main.js', 'AirAttack.js', 'Battlefield.js', 'BridgeCrossing.js'],
  'scenes/belgrade': ['Main.js', 'streets.js', 'Panorama.js'],
  'scenes/uprising': [
    'Main.js', 'startScreen.js', 'Turns.js', 'CrewRelief.js', 'Flyby.js', 'Battlefield.js', 'GroundLayer.js', 'Terrain.js', 'Wind.js',
    'WindEffects.js', 'ShellMarkers.js', 'AimHint.js', 'SwipeAim.js',
  ],
  'scenes/syrmian-front': ['Main.js', 'startScreen.js', 'battlefields.js'],
  'scenes/vis': [
    'Main.js', 'startScreen.js', 'settings.js', 'levels.js', 'paths.js', 'formations.js', 'Waves.js', 'Baza.js',
    'Oblak.js', 'PokretnaPozadina.js', 'Pokretno.js', 'PowerUps.js',
  ],
  // PartisanAim is the existing Partisan's aiming configuration; look libraries and mesh dressers are shown
  // through their owning character stories rather than as duplicate actors.
  // Each partisan woman is a story of her own, of a block of PartisanWomen, as is Pop Vlado of PopVlado; her belt grenades and the measures of what
  // she wears are seen on her, as are the holster and the party armband worn on figures; the SS soldiers' looks and
  // units are their stories' looks, and the armies' packages of guns and of accessories their weapons and accessories;
  // the armies' paints are the colours of the pool's vehicles; Tito's looks are those of his figure, the story of its
  // marshalLowpolyModule.
  'core3d/actor/derived/ww2': ['PartisanAim.js', 'partisanLooks.js', 'italianLooks.js', 'shapeM33.js', 'soldierFace.js', 'savoBlouse.js',
    'PartisanWomen.js', 'PopVlado.js', 'partisanFigure.js', 'BeltGrenade.js', 'wornGear.js', 'PistolHolster.js', 'CapturedPack.js', 'partyArmband.js',
    'sutjeskaLook.js', 'ssGunnerLook.js', 'ssRiflemanLook.js', 'ssOfficerLook.js', 'ssUnits.js', 'heerUnits.js',
    'weaponPackages.js', 'accessoryPackages.js', 'paints.js', 'Tito.js'],
  // the ships' pool holds only the U-boot, which the catalogue leaves out with the models out of the war (KT-04)
  'core3d/actor/derived': ['RenaultTracks.js', 'HotchkissTracks.js', 'trackMotion.js', 'wheelMotion.js', 'rodMotion.js', 'vehicleTravel.js', 'tankCondition.js', 'instanceTankWheels.js', 'turretAim.js', 'aimsAtTarget.js', 'ww2Ships.js',
    // a train's sounds are heard in the story of its game
    'TrainSounds.js'],
  // bases of the planes, and a plane's look, seen in the planes' stories
  // the planes are looks of the Warplane body, seen in its' stories, and the pool's planes fly in theirs as interceptors
  'core3d/actor/aircraft': ['Beaufighter.js', 'FlyingFortress.js', 'Liberator.js', 'Messerschmitt.js', 'Mitchell.js', 'Spitfire.js',
    'ww2Aircraft.js',
    // helpers, looks and bases of the planes' bodies, which were not checked before the folders were joined
    'bomberLooks.js', 'controlSurfaces.js', 'liberatorLooks.js', 'makeInterceptor.js', 'makeWarplane.js', 'restingPose.js', 'TransportSprite.js',
    'SmokeTrail.js', 'WarplaneModel.js', 'wreckPaint.js'],
  // nothing stands in a level before it stands in the catalog (owner, 2026-11-28): the scenery and cover of the games
  // the list of models, and the view of a tower, seen in the tower's story
  // and Kraljevo's sandbag wall, the catalog's sandbags with a body for the tank to push (owner, 2026-12-06)
  'core3d/actor/buildings': ['buildingModels.js', 'BuildingModel.js', 'SandbagWall.js'],
  // and the scatter of a wall the tank breaks, a sight of the wall, not an item (owner); the layout is data, not an item
  'scenes/kraljevo': ['Main.js', 'kraljevo.js', 'valley.js', 'startScreen.js', 'sandbagScatter.js', 'layout.js'],
  // the gunner's seat of Oštrelj's Flakvierling is a view of the level, not an item (owner): the gun is in the catalog
  'core3d/actor/flak': ['FlakGunner.js', 'FlakView.js', 'StrikeTracers.js'],
  // the 2D soldiers seen from the front and the paratroopers are Drvar's, in their own stories; Oštrelj's miner is the
  // German soldier of the catalog kneeling, a variation of a model, not an item of his own (owner)
  // and the soldiers of Oštrelj fighting from cover or throwing bombs are the catalog's soldiers, as the catalog shows no fights (owner)
  'core3d/actor/soldiers': ['CoverSoldierSprite.js', 'ParachutistSprite.js', 'Miner.js', 'CoverSoldierModel.js', 'Bomber.js'],
}

/** 3D objects that are actors: the towers that fire. */
const modules = []

let kinds

before(async() => {
  createPageElements()
  ;({ default: kinds } = await import('/catalog/stories/index.js'))
})

test('every actor in the covered folders has a story', async() => {
  const shown = new Set(kinds.flatMap(kind => kind.stories.flatMap(story => [story.block,
    ...[...story.looks ?? [], ...story.weapons ?? [], ...(story.lookOptions ?? []).flatMap(option => option.choices)]
      .filter(choice => choice.block).map(choice => choice.block),
  ])))
  for (const [folder, without] of Object.entries(folders))
    for (const file of readdirSync(folder).filter(name => name.endsWith('.js') && !without.includes(name)))
      assert.ok(shown.has(await import(`/${folder}/${file}`)), `${folder}/${file} has no story`)
  for (const path of modules) assert.ok(shown.has(await import(`/${path}`)), `${path} has no story`)
})
