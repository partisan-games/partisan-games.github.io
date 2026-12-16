import weaponStatistics from '/data/weaponStatistics.json' with { type: 'json' }

/**
 * The recordings of shots, by the kind of gun: a rifle's or a pistol's single report as another hears it (`shot`) and
 * the player's own, nearer and sharper (`own`); a burst of an automatic weapon, whose recording holds `reports`
 * rounds; a cannon's, an aircraft or anti-aircraft gun's, and a flamethrower's jet.
 */
export const gunSounds = {
  rifle: { shot: 'rifle.mp3', own: 'pucanj.mp3' },
  burst: { shot: 'rafal.mp3', reports: 5 },
  cannon: { shot: 'cannon-shot.mp3' },
  aircraftGun: { shot: 'aircraft-gun.mp3' },
  flame: { shot: 'fire-swoosh.mp3' },
}

/** The sounds of each kind of gun of `weaponStatistics`, by its `type`. */
const byType = {
  Puška: gunSounds.rifle,
  Pištolj: gunSounds.rifle,
  Automat: gunSounds.burst,
  Puškomitraljez: gunSounds.burst,
  'Univerzalni mitraljez': gunSounds.burst,
  'Protivavionski top': gunSounds.aircraftGun,
  'Avionski mitraljez': gunSounds.aircraftGun,
  'Teški avionski mitraljez': gunSounds.aircraftGun,
  'Avionski top': gunSounds.aircraftGun,
  'Teški avionski top': gunSounds.aircraftGun,
  Plamenobacač: gunSounds.flame,
}

/** The sounds of `firearm`, a key of `weaponStatistics`. */
export const gunSound = firearm => byType[weaponStatistics[firearm].type]

/** Play once on crossing a recorded report/burst boundary, including a skipped view update. */
export function playGunfire(sound, previous, shots, reports = 1) {
  if (!sound || shots <= previous) return
  if (Math.floor((shots - 1) / reports) > Math.floor((previous - 1) / reports)) sound.play()
}
