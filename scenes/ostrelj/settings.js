import { morning } from '/core3d/morning.js'

/** Where the train stands at the station, at z 0, as `Train` builds it; down the line z falls as it travels. */
const home = 0
/** The z of the line `travel` metres down it, and how far down the line `z` is. */
export const lineZ = travel => home - travel
export const travelOf = z => home - z

/**
 * Partisan Railway: a train of fighters leaves the forest station of Oštrelj for the front on a day of 1942, past the
 * Supreme Staff's wagons on the siding (owner, 2026-12-01), and the player defends it on its way from the
 * anti-aircraft gun on its last flat wagon, through the stretches of `defence`. The main line runs along z, the train
 * leading towards -z, so it has travelled as many metres as it is short of its home; distances are in metres and
 * chosen for the picture.
 */
export const ostrelj = {
  // the flat wagons of the fighters right behind the locomotive (owner)
  train: ['narrow-locomotive', 'narrow-flatcar', 'narrow-flatcar', 'narrow-boxcar', 'narrow-boxcar'],
  // the Supreme Staff's wagons stand on the siding, `x` from the main line, from `z`
  staff: { x: 4.5, z: -8.5, cars: ['narrow-boxcar', 'narrow-boxcar'] },
  // the 760 mm track, laid from `from` to `to` along z
  track: { from: -1600, to: 60 },
  // the stony clearing of the station, `half` metres either side of the line, from `from` to `to`; firs beyond it
  clearing: { half: 14, from: -40, to: 26 },
  // the land, `width` metres across the line, its points `cell` metres apart, drawn in squares of `piece` metres
  land: { width: 400, cell: 4, piece: 50 },
  // the firs leave a strip of `aside[0]` either side of the line for the camera and cover the mountainsides out to
  // `aside[1]`, `perMetre` of the line in the forest and the share of that in each other stretch, as `thinned`; they
  // are drawn in squares of `piece` metres. The felled one, a shared fir lying down, is `slim` of its girth
  firs: { perMetre: 3.3, aside: [15, 165], from: -1600, to: 70, apart: 3.5, slim: .45, piece: 60,
    thinned: { forest: 1, plateau: .15, cut: .5, hamlet: .2 } },
  // the wooded mountains round the valley, as in Klekovača and Grmeč (owner, 2026-12-01): a heightmap of the country's
  // own relief, each pixel `cell` metres and its brightest `height` metres high, laid with its middle at `z`; the
  // valley floor stays level and the mountains rise out of it from `left` metres to the line's left (-x) and from
  // `right` to its right, at full height `rise` metres farther on
  relief: { file: 'yu-crop.webp', cell: 2.6, height: 75, z: -130, left: 20, right: 30, rise: 55 },
  // the train leaves once the last fighter is aboard and the camera has seen the station off, `wait` seconds after
  // the one or the other
  ride: { wait: 1.5 },
  visibility: { metres: 170, clear: 60, color: morning.haze },
  // the camera is the eyes of a fighter late for the train (owner, 2026-12-01), through his `shots`, each `[second,
  // where his eyes are, what he looks at]`: he stands before the locomotive, to its right, as on the photograph of
  // the first partisan locomotive at Drvar, then walks up onto the platform beside it to the others as they begin to
  // board the flat wagons behind it, his head rising and falling `bob` metres at each of his `steps` a second. There
  // he stops and, once the train is on its way, turns after it within its first `turn` metres; when it is `cut`
  // metres down the line, he is at the gun
  camera: {
    shots: [
      [0, [-3.3, 1.65, -23.5], [0, 1.65, -15]], [3, [-3.3, 1.65, -23.5], [0, 1.65, -15]],
      [6.5, [-4.2, 1.65, -16], [-2, 1.7, -7.5]],
      [8.25, [-4.8, 1.65, -12.2], [-1.5, 2.2, -3]],
      // up onto the platform
      [9.5, [-5, 2.56, -10], [-1.5, 2.2, -1]],
    ],
    bob: .025, steps: 1.8, turn: 8, cut: 35,
  },
  // every man his own look of the partisans' and his own `pose` of `poses`, facing his own way (owner, 2026-12-01). The riders
  // walk out of the crowd one after another, `apart` seconds apart, to their places on each flat wagon, `along` its
  // length from the front and `side` -1 left or 1 right; they set out `from` beside the wagon, as far out as the
  // crowd stands; the first sets out `begin` seconds into the picture, as the late fighter comes up to them
  board: { begin: 8, apart: .9, from: [-3.6, -5.4] },
  // the raised platform the crowd stands on and the riders step from straight onto the wagons, as high as their floor:
  // from `edge` beside the line out to `out`, from `from` to `to` along it, by the cab and the flat wagons;
  // its front leaves the locomotive's wheels visible, while every boarding start remains on the platform
  // behind it as the train stands at the station (owner)
  platform: { edge: -1.05, out: -8, from: -11.5, to: 9.5 },
  // the station as the photographs of Mlinište and Oštrelj show it: a log cabin past the platform's front end, facing
  // the line, the platform's load of barrels along its back, and beyond the siding a stony bank
  // rising `rise` metres from `foot` to `top` across the line, with firs on it
  house: { kind: 'log-cabin', x: -12, z: -23.5, turn: Math.PI / 2 },
  load: [['barrel', -7.3, -10.1], ['barrel', -7.5, -9.3, .4], ['barrel', -6.8, -9.7, 1], ['barrel', -7.4, -8],
    ['barrel', -7.6, -7.2, .7]],
  bank: { foot: 9, top: 32, rise: 5 },
  riders: [
    [{ character: 'worker', look: 'ciglasti', along: .15, side: -1 }, { character: 'worker', look: 'zelenkasti', along: .35, side: 1, pose: 'sit' },
      { woman: 'mira', look: 'teget-pantalone', along: .6, side: -1, turn: .5 }, { character: 'worker', look: 'plava', along: .85, side: 1, turn: -.4, pose: 'ground' }],
    // the last wagon's men, behind the gun, out of its fire: one rides at the back, the other is its `loader`
    [{ character: 'worker', look: 'zelenkasti', along: .88, side: 1, pose: 'sitGun' }, { character: 'nikoletina', look: 'pixel-art', along: .68, side: -1, turn: -.3, loader: true }],
  ],
  // the Flakvierling stands `along` the last wagon, at its front, so it fires past the wagon's men (owner); the player
  // at it takes it turned to `yaw`, ahead and to the left, past the cars, which stop its fire; it reaches down to
  // `pitch.min` and up to `pitch.max`
  gun: { along: .3, yaw: Math.PI * .8, pitch: { min: -Math.PI / 18, max: Math.PI * .45 } },
  // the gunner's health: with a man's 100 the difficulty bot won 19 games of 20 (owner, 2026-12-14)
  gunnerHealth: 60,
  // the enemies and the riders fire at each other from `enemyRange` metres; a man behind cover kneels `beyondCover`
  // metres beyond it, away from the line; a round striking within `pin` metres of him pins him down; a grenade's
  // burst reaches the men within `blast.reach` metres of it
  enemyRange: 140, beyondCover: .6, pin: 2.5,
  // the water station's tower, its tank `aside` of the line, turned `facing` so its spout reaches over it, and its barrels
  water: { aside: -3.4, facing: 0, barrels: [[-1.2, 3, .3], [-.4, 3.6, 1.1], [-1.6, -3.2, 0]] },
  // a man lying on the bank across the line the whole time, watching the train
  watcher: { character: 'worker', look: 'teget', x: 13, z: -.5, pose: 'lie' },
  // men by the staff's wagons
  escort: [{ character: 'worker', look: 'smedja', x: 2.6, z: -12.5, turn: -.3, pose: 'salute' }, { woman: 'mira', look: 'braon-sako', x: 2.2, z: -5.5, turn: .2 },
    { character: 'worker', look: 'smedja', x: 2.8, z: -.5, turn: .4 }],
  // the crowd that stays on the platform and sees them off, each with his own gesture after the train now and then,
  // `cheer` seconds apart or so, and the first within the second number of seconds of its leaving
  crowd: [{ woman: 'mira', look: 'teget-pantalone', x: -4, z: -9.5, pose: 'wave' }, { character: 'worker', look: 'smedja', x: -5.5, z: -8.5, turn: .3, pose: 'sit' },
    { woman: 'mira', look: 'braon-sako', x: -3.8, z: -6.5, turn: -.2 }, { character: 'worker', look: 'zelenkasti', x: -6, z: -3.5, pose: 'sitGun' },
    { character: 'worker', look: 'teget', x: -4.5, z: .5, turn: .4, pose: 'ground' }, { character: 'worker', look: 'teget', x: -6.2, z: 4.5, turn: -.3, pose: 'salute' }],
  cheer: [5, 11],
  // as the train sets out they salute it, each within `within` seconds of its leaving, at his own `pace` of the clip,
  // holding it for a `held` share of it, so no two salute alike (owner)
  salute: { within: 1.5, pace: [.8, 1.2], held: [.7, 1] },
}

/**
 * How a man stands, sits or lies, each a clip of his model's: the one he keeps (`rest`, played as his crouch), the
 * gesture he makes now and then after the train (`gesture`, played as his special), a crate `seat` of that height
 * under him, and whether he has put his gun down. A standing man rests as he stands and shouts. A rider sitting on his
 * crate stays on it in the fight, his gun in his hands (`duck`); any other crouches.
 */
export const poses = {
  stand: { gesture: 'yell' },
  salute: { gesture: 'salute' },
  wave: { gesture: 'greet' },
  sit: { rest: 'sit', gesture: 'clap', seat: .5, unarmed: true, duck: 'sitGun' },
  sitGun: { rest: 'sitGun', gesture: 'fist', seat: .6, duck: 'sitGun' },
  ground: { rest: 'ground', unarmed: true },
  lie: { rest: 'lie', unarmed: true },
}
