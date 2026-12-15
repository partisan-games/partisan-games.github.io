import { texts } from '/scenes/texts.js'
import { plane } from '/core/gameplay/bodies/aircraft/Potez.js'

/**
 * The gun's rounds and the bombs for a flight: a mission lasts about two minutes, some four times the flight the
 * plane's own load was chosen for, so fire stays as scarce (owner). 16 bombs of 10 kg fit the Potez 25's wing racks.
 */
const ammo = plane.ammo * 4
const bombs = 16

/**
 * The first mission's raids: where the view is when each raider comes, in world x, its kind, 'fighter',
 * 'diveBomber', 'bomber' (a He 111) or 'scout' (a Storch), and whether it comes from behind.
 */
const firstRaids = [
  { x: 4000, kind: 'fighter', fromBehind: false },
  { x: 6000, kind: 'scout', fromBehind: false },
  { x: 8000, kind: 'fighter', fromBehind: true },
  { x: 11_500, kind: 'fighter', fromBehind: false },
  { x: 14_000, kind: 'fighter', fromBehind: false },
  { x: 16_500, kind: 'fighter', fromBehind: true },
  { x: 19_500, kind: 'fighter', fromBehind: false },
  // over the depot a Storch looks, a He 111 passes high and two fighters come together
  { x: 23_500, kind: 'scout', fromBehind: false },
  { x: 26_000, kind: 'fighter', fromBehind: true },
  { x: 29_000, kind: 'bomber', fromBehind: false },
  { x: 32_000, kind: 'fighter', fromBehind: false },
  { x: 32_000, kind: 'fighter', fromBehind: false, distance: 600 },
  { x: 36_500, kind: 'diveBomber', fromBehind: false },
  { x: 40_000, kind: 'fighter', fromBehind: true },
  { x: 43_500, kind: 'scout', fromBehind: false },
  // after the alarm they come from both sides
  { x: 47_000, kind: 'fighter', fromBehind: false },
  { x: 47_000, kind: 'fighter', fromBehind: true },
  { x: 50_500, kind: 'diveBomber', fromBehind: false },
  { x: 54_000, kind: 'fighter', fromBehind: false },
  { x: 57_000, kind: 'bomber', fromBehind: false },
  { x: 61_000, kind: 'fighter', fromBehind: true },
  { x: 61_000, kind: 'fighter', fromBehind: false, distance: 600 },
  { x: 65_000, kind: 'diveBomber', fromBehind: false },
  // the last line before the partisan airfield
  { x: 68_500, kind: 'scout', fromBehind: false },
  { x: 71_500, kind: 'fighter', fromBehind: false },
  { x: 74_000, kind: 'fighter', fromBehind: true },
  { x: 77_500, kind: 'diveBomber', fromBehind: false },
  { x: 77_500, kind: 'diveBomber', fromBehind: false, distance: 500 },
  { x: 81_000, kind: 'fighter', fromBehind: false },
  { x: 84_500, kind: 'fighter', fromBehind: true },
  { x: 86_500, kind: 'fighter', fromBehind: false },
]

/** World x of every enemy on the ground, in the order the plane meets them; `flak` is an anti-aircraft gun, and a `motorcycle`, `halftrack` or `armoredCar` carries a machine gun or cannon. */
const firstEnemies = [
  { kind: 'soldier', x: 2200 }, { kind: 'soldier', x: 2320 }, { kind: 'soldier', x: 2460 },
  { kind: 'motorcycle', x: 3350 }, { kind: 'truck', x: 3600 }, { kind: 'legionTruck', x: 3900 }, { kind: 'truck', x: 4200 },
  { kind: 'flak', x: 5200 },
  { kind: 'soldier', x: 6400 }, { kind: 'soldier', x: 6500 },
  { kind: 'flak', x: 7600 },
  { kind: 'tank', x: 8200 },
  { kind: 'train', x: 9000 },
  { kind: 'soldier', x: 10_300 }, { kind: 'soldier', x: 10_420 }, { kind: 'soldier', x: 10_560 },
  { kind: 'flak', x: 11_800 },
  { kind: 'halftrack', x: 12_700 }, { kind: 'truck', x: 13_000 }, { kind: 'truck', x: 13_300 }, { kind: 'legionTruck', x: 13_600 },
  { kind: 'truck', x: 13_900 }, { kind: 'motorcycle', x: 14_200 },
  { kind: 'flak', x: 15_200 }, { kind: 'flak', x: 15_700 },
  { kind: 'soldier', x: 17_000 }, { kind: 'soldier', x: 17_120 },
  { kind: 'train', x: 18_600 },
  { kind: 'tank', x: 19_600 },
  { kind: 'flak', x: 20_400 },
  { kind: 'soldier', x: 21_600 }, { kind: 'soldier', x: 21_720 }, { kind: 'soldier', x: 21_860 },
  // a depot at a crossroads
  { kind: 'soldier', x: 23_200 }, { kind: 'soldier', x: 23_330 },
  { kind: 'armoredCar', x: 24_000 }, { kind: 'motorcycle', x: 24_400 }, { kind: 'motorcycle', x: 24_700 },
  { kind: 'flak', x: 25_800 },
  { kind: 'truck', x: 27_000 }, { kind: 'truck', x: 27_250 }, { kind: 'legionTruck', x: 27_500 }, { kind: 'truck', x: 27_750 },
  { kind: 'truck', x: 28_000 }, { kind: 'soldier', x: 28_300 }, { kind: 'soldier', x: 28_420 },
  { kind: 'tank', x: 29_600 },
  { kind: 'flak', x: 30_800 }, { kind: 'soldier', x: 31_000 },
  { kind: 'train', x: 33_000 },
  { kind: 'halftrack', x: 35_200 }, { kind: 'halftrack', x: 35_600 },
  { kind: 'soldier', x: 36_600 }, { kind: 'soldier', x: 36_720 }, { kind: 'soldier', x: 36_860 }, { kind: 'soldier', x: 37_000 },
  { kind: 'flak', x: 38_200 },
  { kind: 'armoredCar', x: 39_500 }, { kind: 'truck', x: 39_850 }, { kind: 'legionTruck', x: 40_200 },
  { kind: 'soldier', x: 41_600 }, { kind: 'soldier', x: 41_720 },
  { kind: 'tank', x: 43_000 },
  // past half way, where the alarm goes up: a belt of flak and armour
  { kind: 'flak', x: 45_600 }, { kind: 'flak', x: 46_200 },
  { kind: 'soldier', x: 47_200 }, { kind: 'soldier', x: 47_320 }, { kind: 'soldier', x: 47_460 },
  { kind: 'tank', x: 48_400 }, { kind: 'tank', x: 48_900 },
  { kind: 'halftrack', x: 49_800 },
  { kind: 'flak', x: 51_000 },
  { kind: 'train', x: 53_000 },
  { kind: 'motorcycle', x: 55_000 }, { kind: 'motorcycle', x: 55_250 }, { kind: 'motorcycle', x: 55_500 },
  { kind: 'soldier', x: 56_500 }, { kind: 'soldier', x: 56_620 },
  { kind: 'flak', x: 57_600 }, { kind: 'flak', x: 58_000 }, { kind: 'flak', x: 58_400 },
  { kind: 'truck', x: 59_800 }, { kind: 'truck', x: 60_100 }, { kind: 'halftrack', x: 60_450 }, { kind: 'truck', x: 60_800 },
  { kind: 'armoredCar', x: 62_000 },
  { kind: 'soldier', x: 63_200 }, { kind: 'soldier', x: 63_320 }, { kind: 'soldier', x: 63_440 },
  { kind: 'tank', x: 64_600 },
  // the last line before the partisan airfield
  { kind: 'flak', x: 66_800 },
  { kind: 'legionTruck', x: 67_800 }, { kind: 'legionTruck', x: 68_100 }, { kind: 'motorcycle', x: 68_400 },
  { kind: 'soldier', x: 69_600 }, { kind: 'soldier', x: 69_720 },
  { kind: 'halftrack', x: 70_800 }, { kind: 'tank', x: 71_300 },
  { kind: 'flak', x: 72_600 },
  { kind: 'train', x: 74_800 },
  { kind: 'soldier', x: 76_800 }, { kind: 'soldier', x: 76_920 }, { kind: 'soldier', x: 77_060 }, { kind: 'soldier', x: 77_180 },
  { kind: 'armoredCar', x: 78_200 }, { kind: 'armoredCar', x: 78_600 },
  { kind: 'flak', x: 79_800 }, { kind: 'flak', x: 80_300 },
  { kind: 'truck', x: 81_500 }, { kind: 'truck', x: 81_800 }, { kind: 'truck', x: 82_100 },
  { kind: 'tank', x: 83_400 },
  { kind: 'soldier', x: 84_600 }, { kind: 'soldier', x: 84_720 },
  { kind: 'flak', x: 85_800 },
  { kind: 'soldier', x: 87_200 }, { kind: 'soldier', x: 87_320 }, { kind: 'soldier', x: 87_460 },
]

/**
 * The second mission takes off from the airfield the first one landed on and attacks what moves on the roads; only
 * fire from the ground, no fighters.
 */
const secondEnemies = [
  { kind: 'motorcycle', x: 2150 }, { kind: 'truck', x: 2400 }, { kind: 'truck', x: 2700 }, { kind: 'legionTruck', x: 3000 },
  { kind: 'flak', x: 3500 },
  { kind: 'soldier', x: 5200 }, { kind: 'soldier', x: 5320 },
  { kind: 'halftrack', x: 5900 }, { kind: 'tank', x: 6200 },
  { kind: 'flak', x: 7000 },
  { kind: 'train', x: 8800 },
  { kind: 'flak', x: 10_500 },
  { kind: 'soldier', x: 12_000 }, { kind: 'soldier', x: 12_120 }, { kind: 'soldier', x: 12_260 },
  { kind: 'motorcycle', x: 12_750 }, { kind: 'legionTruck', x: 13_000 }, { kind: 'truck', x: 13_300 }, { kind: 'halftrack', x: 13_650 },
  { kind: 'flak', x: 14_000 },
  // a column at a bridge
  { kind: 'soldier', x: 15_800 }, { kind: 'soldier', x: 15_920 },
  { kind: 'motorcycle', x: 16_900 }, { kind: 'armoredCar', x: 17_300 },
  { kind: 'flak', x: 18_400 },
  { kind: 'truck', x: 19_600 }, { kind: 'truck', x: 19_900 }, { kind: 'truck', x: 20_200 }, { kind: 'legionTruck', x: 20_500 },
  { kind: 'truck', x: 20_800 }, { kind: 'halftrack', x: 21_150 },
  { kind: 'flak', x: 22_400 }, { kind: 'flak', x: 22_900 },
  { kind: 'tank', x: 24_000 }, { kind: 'tank', x: 24_500 },
  { kind: 'soldier', x: 25_600 }, { kind: 'soldier', x: 25_720 }, { kind: 'soldier', x: 25_860 },
  { kind: 'train', x: 27_600 },
  // a village by the railway
  { kind: 'flak', x: 30_200 },
  { kind: 'halftrack', x: 31_400 }, { kind: 'legionTruck', x: 31_750 }, { kind: 'legionTruck', x: 32_050 },
  { kind: 'soldier', x: 33_200 }, { kind: 'soldier', x: 33_320 }, { kind: 'soldier', x: 33_440 }, { kind: 'soldier', x: 33_560 },
  { kind: 'armoredCar', x: 34_600 }, { kind: 'motorcycle', x: 34_950 }, { kind: 'motorcycle', x: 35_200 },
  { kind: 'flak', x: 36_400 },
  { kind: 'train', x: 38_400 },
  { kind: 'tank', x: 40_400 }, { kind: 'truck', x: 40_800 }, { kind: 'truck', x: 41_100 },
  { kind: 'flak', x: 42_200 },
  // a long column on the move, guarded from the air
  { kind: 'soldier', x: 43_800 }, { kind: 'soldier', x: 43_920 },
  { kind: 'motorcycle', x: 44_800 }, { kind: 'motorcycle', x: 45_050 }, { kind: 'armoredCar', x: 45_400 },
  { kind: 'flak', x: 46_600 }, { kind: 'flak', x: 47_000 },
  { kind: 'truck', x: 48_200 }, { kind: 'truck', x: 48_500 }, { kind: 'truck', x: 48_800 }, { kind: 'legionTruck', x: 49_100 },
  { kind: 'truck', x: 49_400 }, { kind: 'halftrack', x: 49_750 }, { kind: 'tank', x: 50_200 },
  { kind: 'flak', x: 51_600 },
  { kind: 'soldier', x: 52_800 }, { kind: 'soldier', x: 52_920 }, { kind: 'soldier', x: 53_060 },
  { kind: 'halftrack', x: 54_000 }, { kind: 'truck', x: 54_350 },
  { kind: 'flak', x: 55_400 },
]

/**
 * The third mission, after the German air raid on the partisan airfield in July 1942: the plane stands on the runway
 * under the siren. Two Ju 87s come at once, from farther out, so that the first bomb falls some 5 to 8 seconds after
 * the start on screens 1024 to 1920 px wide: `distance` is how far outside the view a raider enters, in pixels.
 */
const thirdRaids = [
  { x: 0, kind: 'diveBomber', fromBehind: false, distance: 2000 },
  { x: 3000, kind: 'fighter', fromBehind: true },
  { x: 5000, kind: 'diveBomber', fromBehind: false },
  { x: 6000, kind: 'bomber', fromBehind: false },
  { x: 7000, kind: 'fighter', fromBehind: false },
  { x: 9000, kind: 'diveBomber', fromBehind: false },
  { x: 9000, kind: 'diveBomber', fromBehind: false, distance: 500 },
  // He 111s with an escort, then Ju 87s in pairs, and a Storch that looks where the bombs fell
  { x: 13_000, kind: 'bomber', fromBehind: false },
  { x: 13_000, kind: 'fighter', fromBehind: true },
  { x: 17_000, kind: 'diveBomber', fromBehind: false },
  { x: 17_000, kind: 'diveBomber', fromBehind: false, distance: 500 },
  { x: 21_000, kind: 'fighter', fromBehind: false },
  { x: 24_000, kind: 'bomber', fromBehind: false },
  { x: 28_000, kind: 'scout', fromBehind: false },
  { x: 31_000, kind: 'diveBomber', fromBehind: false },
  { x: 38_000, kind: 'diveBomber', fromBehind: false },
  { x: 38_000, kind: 'diveBomber', fromBehind: false, distance: 500 },
]

/** Few enemies on the ground, far from the airfield: the fight is in the air. */
const thirdEnemies = [
  { kind: 'motorcycle', x: 5700 }, { kind: 'truck', x: 6000 }, { kind: 'truck', x: 6300 },
  { kind: 'armoredCar', x: 7400 }, { kind: 'flak', x: 8000 },
  { kind: 'motorcycle', x: 15_200 }, { kind: 'flak', x: 16_000 },
  { kind: 'truck', x: 22_500 }, { kind: 'truck', x: 22_800 }, { kind: 'halftrack', x: 23_100 },
  { kind: 'flak', x: 26_000 },
  { kind: 'armoredCar', x: 30_500 }, { kind: 'soldier', x: 30_900 }, { kind: 'soldier', x: 31_020 },
  { kind: 'flak', x: 36_000 },
  { kind: 'tank', x: 40_000 },
  { kind: 'flak', x: 44_000 },
]

/**
 * The missions in the order they are flown; winning one shows its `outro` and goes on to the next. Each gives the
 * task shown at its start, whether the plane takes off from an airfield, whether it flies in NDH markings that fool
 * the enemy until half way, whether it can crash into the ruin, the world x of the airfield to land on, the enemies on
 * the ground, the raids, the gun's rounds and the bombs. In an `airRaid` the siren wails from the start, a raider not shot down
 * comes back after it leaves the view, and landing wins only once none is left.
 */
export const missions = [
  {
    ...texts['franjo-kluz'].missions[0],
    takeoff: false,
    disguised: true,
    solidRuin: true,
    airfieldX: 90_000,
    enemies: firstEnemies,
    raids: firstRaids,
    airRaid: false,
    ammo,
    bombs,
  },
  {
    ...texts['franjo-kluz'].missions[1],
    takeoff: true,
    disguised: false,
    solidRuin: true,
    airfieldX: 58_000,
    enemies: secondEnemies,
    raids: [],
    airRaid: false,
    ammo,
    bombs,
  },
  {
    ...texts['franjo-kluz'].missions[2],
    takeoff: true,
    disguised: false,
    solidRuin: false,
    airfieldX: 50_000,
    enemies: thirdEnemies,
    raids: thirdRaids,
    airRaid: true,
    ammo,
    bombs,
  },
]
