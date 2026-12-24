import { gunSound, gunSounds } from '/core/actor/gunSounds.js'

/**
 * The 3D models of the guns a character holds, each turned so its muzzle points along +z, with how it is held:
 * `hold.length` is its real length in metres, and `grip` (between the thumb and index of the firing hand), `fore`
 * (the same of the other hand) and `tip` (its muzzle) are points as fractions [x, y, z] of its bounding box.
 * `boreFrom` is a second point inside the barrel when its measured axis is angled away from +z. Any character holds any of them by these points alone (`TwoHandedGrip`), so a gun fits every character without
 * adjustments of its own; a character's copy may add `hold.shift`, the gun moved in its hands (`TwoHandedGrip.shift`).
 * `carries` lists the holds of `clipHands` whose clips fit it; a gun carried otherwise than a rifle brings its `clips`,
 * which take the place of those of whoever holds it, a state of none (null) taken from him, and the `firearm` and `attackSound` it fires by (`armedWith`),
 * the sound of its kind of gun (`gunSound`).
 */

// a rifle, whose make is the army's (a Mauser of the Partisans, a Kar98k of the Germans), fires as its holder's own
const longGun = ['longGun']
/**
 * How anyone carries and fires a machine gun: his stance, walk and run, and his two bursts, standing from the hip, as
 * he stands (`burstClip`), and crouched, each an attack of its own, and crouched aiming as he fires crouched, held
 * still (`stillClip`) (owner, 2026-12-02).
 */
const machineGun = { carries: ['machineGun', 'longGun'], attackSound: gunSounds.burst.shot, clips: { idle: 'Machine Gun Idle',
  walk: 'Machine Gun Walk', run: 'Rifle Run', attack: 'Machine Gun Burst', crouch: 'Crouch Aim',
  crouchAttack: 'Crouch Rapid Fire' } }

export const rifleOriginal = { file: 'weapon/rifle.fbx', scale: 1.25, angle: Math.PI, carries: longGun,
  hold: { length: 1.04, grip: [.68, .33, .22], fore: [.70, .60, .40],
    tip: [.3693, .8335, 1], boreFrom: [.4202, .8335, .9] } }

/** The approved lighter Kar98k is shared by every game; the original remains a catalogue comparison. */
export const rifle = { ...rifleOriginal, file: 'weapon/kar98k-lowpoly/model.fbx' }

export const berthier = { file: 'weapon/rifle-berthier/model.fbx', scale: .6, angle: Math.PI, carries: longGun, firearm: 'berthier',
  attackSound: gunSound('berthier').shot,
  hold: { length: 1.09, grip: [.57, .533, .275], fore: [.67, .767, .50], tip: [.53, .89, 1] } }

// M1891/30, 1.232 m long; its file lies with its barrel along +x, its bolt handle along +z, as measured on its model: the
// right hand on the wrist of its stock, the left on its forestock ahead of the magazine
export const mosinNagant = { file: 'weapon/mosin-nagant/model.glb', scale: 1, angle: -Math.PI / 2, carries: longGun,
  firearm: 'mosinNagant', attackSound: gunSound('mosinNagant').shot, hold: { length: 1.232, grip: [.78, .52, .22], fore: [.78, .70, .48], tip: [.78, .83, 1] } }

export const mg42 = { file: 'weapon/mg-42-lowpoly/model.glb', scale: 1.4, ...machineGun, firearm: 'mg42',
  hold: { length: 1.19, grip: [.50, .545, .233], fore: [.51, .707, .47], tip: [.5021, .7615, 1] } }

export const mg34 = { file: 'weapon/mg-34/model.glb', scale: 1, angle: Math.PI / 2, ...machineGun, firearm: 'mg34',
  hold: { length: 1.22, grip: [.52, .44, .205], fore: [.52, .60, .46], tip: [.52, .66, 1] } }

// Mixamo has no clips of a submachine gun: it is carried as a rifle and fires bursts (owner, 2026-12-02)
export const mp40 = { file: 'weapon/machine-gun/model.fbx', scale: .01, carries: longGun, firearm: 'mp40',
  attackSound: gunSounds.burst.shot,
  hold: { length: .66, grip: [.50, .66, .36], fore: [.50, .80, .60], tip: [.5, .8769, 1] } }

// Mk II: the right hand on the wrist of its skeleton stock, the left on its perforated barrel sleeve
export const sten = { file: 'weapon/sten-mk2/model.glb', scale: .264, angle: -Math.PI / 2, carries: longGun, firearm: 'sten',
  attackSound: gunSounds.burst.shot,
  hold: { length: .762, grip: [.112, .70, .35], fore: [.112, .80, .82], tip: [.112, .835, 1] } }

export const bren = { file: 'weapon/bren/model.glb', scale: .95, angle: -Math.PI / 2, ...machineGun, firearm: 'bren',
  hold: { length: 1.16, grip: [.55, .25, .31], fore: [.55, .33, .58], tip: [.55, .42, 1] } }

export const flameGun = { file: 'weapon/flame-gun/model.fbx', scale: .75, doubleSide: true, carries: machineGun.carries,
  hold: { length: .90, grip: [.52, .68, .08], fore: [.52, .42, .64], tip: [.53, .82, 1] } }

/**
 * A pistol, held in the right hand alone as its model lies in the hand; its muzzle is the point `tip`, as fractions of
 * its bounding box, and its barrel points along its own axis `barrel`, as measured on the model; the other hand is
 * free. It brings its run and its shot; its holder stands and walks as his own, the pistol down (owner, 2026-12-02).
 */
export const luger = { file: 'weapon/luger/model.fbx', scale: .18, carries: ['pistol', 'free'], firearm: 'luger',
  attackSound: gunSound('luger').shot,
  clips: { run: 'Pistol Run', attack: 'Shooting' }, tip: [.9, 1, .51], barrel: [0, 1, 0] }

// laid in its file as the Luger lies in the hand, its barrel on the Luger's line, and as long as a Nagant, 235 mm
export const revolver = { ...luger, file: 'weapon/revolver/model.fbx', scale: .19, firearm: 'nagant', tip: [.88, 1, .51] }

// laid in their files as the Luger lies in the hand (their node Hand), and as long as a C96, 312 mm, and a PP, 170 mm
export const c96 = { ...luger, file: 'weapon/mauser-c96/model.glb', scale: 12.72, firearm: 'c96', tip: [.9, 1, .5],
  mergeStill: true }
export const waltherPp = { ...luger, file: 'weapon/walther-pp/model.glb', scale: .0572, firearm: 'waltherPp',
  tip: [.9, 1, .5] }
