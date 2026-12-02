/**
 * The 3D models of the guns a character holds, each turned so its muzzle points along +z, with how it is held:
 * `hold.length` is its real length in metres, and `grip` (between the thumb and index of the firing hand), `fore`
 * (the same of the other hand) and `tip` (its muzzle) are points as fractions [x, y, z] of its bounding box. Any
 * character holds any of them by these points alone (`TwoHandedGrip`), so a gun fits every character without
 * adjustments of its own; a character's copy may add `hold.shift`, the gun moved in its hands (`TwoHandedGrip.shift`).
 */
export const rifle = { file: 'weapon/rifle.fbx', scale: 1.25, angle: Math.PI,
  hold: { length: 1.04, grip: [.68, .33, .22], fore: [.70, .60, .40], tip: [.13, .78, 1] } }

export const berthier = { file: 'weapon/rifle-berthier/model.fbx', scale: .6, angle: Math.PI,
  hold: { length: 1.09, grip: [.57, .533, .275], fore: [.67, .767, .50], tip: [.53, .89, 1] } }

export const mg42 = { file: 'weapon/mg-42/lowpoly.fbx', scale: 1.4,
  hold: { length: 1.19, grip: [.50, .545, .233], fore: [.51, .707, .47], tip: [.50, .76, 1] } }

export const mg42Detailed = { file: 'weapon/mg-42/model.fbx', scale: .4,
  hold: { length: 1.19, grip: [.33, .40, .25], fore: [.33, .55, .47], tip: [.33, .70, 1] } }

export const mg34 = { file: 'weapon/mg-34/model.glb', scale: 1, angle: Math.PI / 2,
  hold: { length: 1.22, grip: [.52, .44, .205], fore: [.52, .60, .46], tip: [.52, .66, 1] } }

export const mp40 = { file: 'weapon/machine-gun/model.fbx', scale: .01,
  hold: { length: .66, grip: [.50, .66, .36], fore: [.50, .80, .60], tip: [.50, .88, 1] } }

export const sten = { file: 'weapon/sten/model.glb', scale: .3, angle: -Math.PI / 2,
  hold: { length: .76, grip: [.12, .62, .40], fore: [.12, .80, .72], tip: [.12, .82, 1] } }

export const bren = { file: 'weapon/bren/model.glb', scale: .95, angle: -Math.PI / 2,
  hold: { length: 1.16, grip: [.55, .25, .31], fore: [.55, .33, .58], tip: [.55, .42, 1] } }

export const flameGun = { file: 'weapon/flame-gun/model.fbx', scale: .75, doubleSide: true,
  hold: { length: .90, grip: [.52, .68, .08], fore: [.52, .42, .64], tip: [.53, .82, 1] } }

/**
 * A pistol, held in the right hand alone as its model lies in the hand; its muzzle is the point `tip`, as fractions of
 * its bounding box, and its barrel points along its own axis `barrel`, as measured on the model.
 */
export const luger = { file: 'weapon/luger/model.fbx', scale: .18, tip: [.9, 1, .51], barrel: [0, 1, 0] }
