/**
 * One scale of health for every game, 2D and 3D, and the catalogue (owner, 2026-11-30): what each kind of target
 * takes before it is destroyed, an ordinary soldier 100, and the share of a bullet's damage it takes (`bullet`), none
 * through a tank's armour and a tenth through the light armour of an armoured car, which a heavier machine gun pierces.
 * It is the whole toughness of the target, not its armour or its parts; the crew of a gun are soldiers of their own.
 */
export const durability = {
  crate: { health: 50, bullet: 1 },
  mine: { health: 50, bullet: 1 },
  soldier: { health: 100, bullet: 1 },
  motorcycle: { health: 200, bullet: 1 },
  car: { health: 300, bullet: 1 },
  smallBoat: { health: 300, bullet: 1 },
  lightPlane: { health: 300, bullet: 1 },
  truck: { health: 400, bullet: 1 },
  patrolBoat: { health: 400, bullet: 1 },
  fighter: { health: 500, bullet: 1 },
  gun: { health: 600, bullet: .1 },
  wagon: { health: 600, bullet: 1 },
  armoredCar: { health: 600, bullet: .1 },
  diveBomber: { health: 700, bullet: 1 },
  halftrack: { health: 700, bullet: .1 },
  lightTank: { health: 800, bullet: 0 },
  building: { health: 800, bullet: 0 },
  // two tank shells break a bunker, at most (owner, 2026-12-01)
  bunker: { health: 800, bullet: 0 },
  ship: { health: 1000, bullet: 1 },
  mediumTank: { health: 1000, bullet: 0 },
  bomber: { health: 1200, bullet: 1 },
  heavyTank: { health: 1400, bullet: 0 },
  locomotive: { health: 1500, bullet: 1 },
  bridge: { health: 3000, bullet: 0 },
  armoredTrain: { health: 3000, bullet: 0 },
}

/**
 * The damage of one hit of each kind of weapon on the same scale, and whether it is a `bullet`, which armour stops,
 * or an explosion: a rifle or machine-gun round fells a soldier in one or two hits, a stick grenade takes a fifth of a
 * light tank, a 37 mm shell a third of a light tank and a 75 mm shell half. A burst reaches `radius` metres (`blast`),
 * a grenade's 3 m in every game that throws one.
 */
export const hits = {
  pistol: { damage: 40, bullet: true },
  submachineGun: { damage: 45, bullet: true },
  rifle: { damage: 60, bullet: true },
  machineGun: { damage: 60, bullet: true },
  // a 12.7 or 13 mm round, which no source puts on this scale: between a rifle round and a 20 mm shell (estimate)
  heavyMachineGun: { damage: 100, bullet: true },
  cannon20: { damage: 150, bullet: false },
  grenade: { damage: 160, bullet: false, radius: 3 },
  shell37: { damage: 270, bullet: false },
  shell75: { damage: 400, bullet: false },
  rocket: { damage: 800, bullet: false },
  bomb: { damage: 1500, bullet: false },
}

/**
 * The damage of a burst of `damage` on a target `distance` metres off: all of it within `lethal` metres, and less
 * farther off, falling with the square of the distance (owner, 2026-11-30: bombs were never precise).
 */
export const blastDamage = (damage, distance, lethal) => damage * Math.min(1, (lethal / distance) ** 2)

/** The damage a bullet of `damage` deals to `target`, through its armour: a target that says no share takes all of it. */
export const bulletDamage = (target, damage) => damage * (target.bulletShare ?? 1)

/** The body settings of a target of a `kind` of `durability`: its health and the share of a bullet it takes. */
export const toughness = kind => ({ health: durability[kind].health, bulletShare: durability[kind].bullet })
