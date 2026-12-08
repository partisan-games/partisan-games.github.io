import { modelStatistics } from '/core/gameplay/modelStatistics.js'

const nose = { ahead: Math.PI, left: -Math.PI / 2, right: Math.PI / 2 }

/** The `count` propellers a model's file names Propeller_1, Propeller_2… */
const propellers = count => Array.from({ length: count }, (_, i) => `Propeller_${i + 1}`)

/** A gun on each wing, or on each side of the nose, its muzzles mirrored across the plane. */
export const pair = (gun, rounds, { ahead, up, side }) => ({ gun, rounds, at: [-1, 1].map(way => ({ ahead, up, side: way * side })) })

/** A single gun, as one in the hub of the propeller. */
export const single = (gun, rounds, muzzle) => ({ gun, rounds, at: [muzzle] })

/**
 * The Spitfire Mk Vc of No. 352 (Yugoslav) Squadron: a Hispano cannon in each wing, where the model has its barrel,
 * two Brownings outboard of it, at its leading edge (`ahead`, `up`), and a bomb under each wing.
 */
export const spitfireVc = (cannon, { ahead, up }) => ({ bombs: 2, guns: [pair('hispano', 120, cannon),
  pair('browning303', 350, { ahead, up, side: cannon.side + .65 }), pair('browning303', 350, { ahead, up, side: cannon.side + 1.2 })] })

/**
 * A plane as a game loads it, measured in three.js: `size` is the height of the whole model that makes its wingspan the
 * real one, `angle` turns its nose to -z, as the game flies it, and `propellerNames` are its parts that turn as one.
 * Its `guns` and `bombs` are those of the variant its record names ([armament](../../../docs/AVIONI.md)),
 * each muzzle where the model has the barrel, or where the gun was on the real plane, in the model's metres.
 */
function plane(name, file, size, angle, { propellerNames = [], physical, drawnPropeller, guns = [], bombs = 0 } = {}) {
  const body = { file, size, angle }
  return { name, models: [body], description: { model: body, propellerNames, guns, bombs, ...physical && { physical },
    ...drawnPropeller && { drawnPropeller } } }
}

/**
 * The warplanes of the Second World War the project has models of, besides the ones of their own modules: a pool for
 * games, each flown as a fighter is; another model of a type the project has is a plane of its own (owner, 2026-12-03). The small
 * Spitfire turns no propeller, as its is not a part of its own; the Bf 109 E-3, whose is grown into it, has one drawn.
 */
export const aircraft = {
  'fw-190': plane('Fw 190', 'aircraft/focke-wulf-fw-190/model.glb', 2.273, nose.ahead, {
    propellerNames: ['Plane007_0', 'Circle002_0'], physical: modelStatistics['fw-190'], bombs: 1,
    guns: [pair('mg17', 900, { ahead: 2.09, up: 1.18, side: .15 }), pair('mg151', 250, { ahead: 1.2, up: .25, side: .9 }),
      pair('mgffm', 90, { ahead: 1.17, up: .45, side: 2.5 })] }),
  'fw-190-wurger': plane('Fw 190 Würger', 'aircraft/focke-wulf-fw-190-wurger/model.glb', 2.608, 0, {
    propellerNames: propellers(1), physical: modelStatistics['fw-190'], bombs: 1,
    guns: [pair('mg17', 900, { ahead: 2.8, up: .26, side: .13 }), pair('mg151', 250, { ahead: 3.05, up: -.78, side: 1.02 }),
      pair('mgffm', 90, { ahead: 2.96, up: -.66, side: 2.32 })] }),
  'p-51': plane('P-51 Mustang', 'aircraft/north-american-p-51-mustang/model.glb', 3.274, nose.ahead, {
    propellerNames: ['Nose_6'], physical: modelStatistics['p-51'], bombs: 2,
    guns: [pair('m2Browning', 380, { ahead: 2.2, up: -.9, side: 2.25 }), pair('m2Browning', 270, { ahead: 2.2, up: -.9, side: 2.5 }),
      pair('m2Browning', 270, { ahead: 1.9, up: -.9, side: 2.75 })] }),
  // its nose at its origin, its propeller a grey disc there, as if turning; its guns, four in each wing at its leading
  // edge, where they were on the real plane
  'p-47': plane('P-47 Thunderbolt', 'aircraft/republic-p-47-thunderbolt/model.glb', 3.597, nose.left, {
    physical: modelStatistics['p-47'], bombs: 3,
    guns: [2.5, 2.8, 3.1, 3.4].map(side => pair('m2Browning', 425, { ahead: -1.6, up: 1.13, side })) }),
  'p-38': plane('P-38 Lightning', 'aircraft/lockheed-p-38-lightning/model.glb', 3.005, nose.left, {
    propellerNames: propellers(2), physical: modelStatistics['p-38'], bombs: 2,
    guns: [pair('m2Browning', 500, { ahead: 5.6, up: .1, side: .12 }), pair('m2Browning', 500, { ahead: 5.6, up: -.05, side: .12 }),
      single('hispanoM2', 150, { ahead: 5.5, up: -.2, side: 0 })] }),
  'yak-9': plane('Jak-9', 'aircraft/yakovlev-yak-9/model.glb', 2.797, nose.right, {
    propellerNames: ['Yak-9_Propellor_0'], physical: modelStatistics['yak-9'],
    guns: [single('shvak', 120, { ahead: 4, up: -.05, side: 0 }), single('ubs', 200, { ahead: 2.9, up: .22, side: -.15 })] }),
  // its forward guns are its crew's, in the windscreen and the front of the gondola, fired ahead
  'ju-88': plane('Ju 88', 'aircraft/junkers-ju-88/model.glb', 4.611, nose.ahead, {
    propellerNames: propellers(2), physical: modelStatistics['ju-88'], bombs: 4,
    guns: [single('mg81', 1000, { ahead: 5.2, up: 2, side: .1 }), single('mg81', 1000, { ahead: 5.5, up: .3, side: 0 })] }),
  // its file has it turned 120° off its nose and its middle off its origin; its forward guns are its crew's, in the
  // windscreen and the glazed nose, fired ahead
  'do-17': plane('Do 17', 'aircraft/dornier-do-17/model.glb', 4.15, -2.094, {
    propellerNames: ['Cylinder63', 'Cylinder51'], physical: modelStatistics['do-17'], bombs: 4,
    guns: [single('mg15', 375, { ahead: 6.2, up: 2.8, side: 1.82 }), single('mg15', 375, { ahead: 7, up: 2.3, side: 1.82 })] }),
  // the transport that flew the wounded out of Bosnia and supplies in to the Partisans; its file has it turned 129° off its
  // nose; it had no gun and carried no bombs
  'c-47': plane('C-47 Skytrain', 'aircraft/douglas-c-47/model.glb', 6.561, -2.257, {
    propellerNames: propellers(2), physical: modelStatistics['c-47'] }),
  // its nose is at its origin, the rest of it behind
  'spitfire-lowpoly': plane('Spitfire lowpoly', 'aircraft/supermarine-spitfire-lowpoly/model.glb', 2.303, nose.right,
    spitfireVc({ ahead: -1.32, up: .48, side: 2.1 }, { ahead: -2.2, up: .5 })),
  'b-25-lowpoly': plane('B-25 lowpoly', 'aircraft/north-american-b-25-mitchell-lowpoly/model.glb', 4.799, nose.right, {
    propellerNames: propellers(2), physical: modelStatistics['b-25'], bombs: 6,
    guns: [single('m2Browning', 300, { ahead: 8, up: -.1, side: 0 }), single('m2Browning', 300, { ahead: 7.9, up: -.25, side: .12 }),
      pair('m2Browning', 400, { ahead: 5.8, up: -.3, side: .65 }), pair('m2Browning', 400, { ahead: 5.8, up: -.5, side: .65 })] }),
  'bf-110': plane('Bf 110', 'aircraft/messerschmitt-bf-110/model.glb', 4.165, nose.ahead, {
    propellerNames: propellers(2), physical: modelStatistics['bf-110'], bombs: 2,
    guns: [pair('mg17', 1000, { ahead: 5.9, up: .48, side: .1 }), pair('mg17', 1000, { ahead: 5.9, up: .38, side: .22 }),
      pair('mg151', 300, { ahead: 4.6, up: -.15, side: .15 })] }),
  // a lighter Bf 110 for far scenes, its spinning propellers drawn as discs; its guns where the real plane had them
  'bf-110-lowpoly': plane('Bf 110 lowpoly', 'aircraft/messerschmitt-bf-110-lowpoly/model.glb', 3.229, nose.left, {
    physical: modelStatistics['bf-110'], bombs: 2,
    guns: [pair('mg17', 1000, { ahead: 7.1, up: .2, side: .1 }), pair('mg17', 1000, { ahead: 7.1, up: .1, side: .22 }),
      pair('mg151', 300, { ahead: 5.8, up: -.3, side: .15 })] }),
  'hs-129': plane('Hs 129', 'aircraft/henschel-hs-129/model.glb', 3.501, nose.right, {
    propellerNames: propellers(2), physical: modelStatistics['hs-129'], bombs: 4,
    guns: [pair('mg17', 500, { ahead: 1.4, up: 1.35, side: .35 }), pair('mg151', 125, { ahead: 1.4, up: 1.1, side: .35 })] }),
  'he-111': plane('He 111', 'aircraft/heinkel-he-111-h6/model.glb', 4.603, nose.ahead, {
    propellerNames: propellers(2), physical: modelStatistics['he-111'], bombs: 8,
    guns: [single('mgff', 180, { ahead: 1.7, up: 1.6, side: 0 })] }),
  // the He 111 H, its file named B, with the glazed nose of the H; the MG FF in its nose
  'he-111-b': plane('He 111 B', 'aircraft/heinkel-he-111-b/model.glb', 4.81, nose.ahead, {
    propellerNames: propellers(2), physical: modelStatistics['he-111'], bombs: 8,
    guns: [single('mgff', 180, { ahead: 8.7, up: -.3, side: 0 })] }),
  // its file has it turned 116° off its nose; no gun of it fired ahead
  'he-70': plane('He 70', 'aircraft/heinkel-he-70/model.glb', 3.725, -2.027, {
    propellerNames: ['VINT-FACES'], physical: modelStatistics['he-70'], bombs: 6 }),
  'bf-109-lowpoly': plane('Bf 109 lowpoly', 'aircraft/messerschmitt-bf-109-lowpoly/model.glb', 3.447, nose.ahead, {
    propellerNames: ['Propeller'], physical: modelStatistics['bf-109'], bombs: 1,
    guns: [pair('mg131', 300, { ahead: 3.37, up: .45, side: .15 }), single('mg151', 200, { ahead: 4.45, up: .07, side: 0 })] }),
  // a lighter Bf 109 G for far scenes; its cowling guns and hub cannon where the real plane had them
  'bf-109-lowpoly-2': plane('Bf 109 lowpoly 2', 'aircraft/messerschmitt-bf-109-lowpoly-2/model.glb', 3.67, nose.ahead, {
    propellerNames: ['Propellor_1'], physical: modelStatistics['bf-109'], bombs: 1,
    guns: [pair('mg131', 300, { ahead: 2, up: 1, side: .15 }), single('mg151', 200, { ahead: 3, up: .06, side: 0 })] }),
  // a lighter Spitfire for far scenes, its cannon where the model's wing has a corner
  'spitfire-lowpoly-2': plane('Spitfire lowpoly 2', 'aircraft/supermarine-spitfire-lowpoly-2/model.glb', 3.2, nose.ahead, {
    propellerNames: ['Propeller'], physical: modelStatistics['spitfire-vc'], ...spitfireVc({ ahead: 1.71, up: 1.97, side: 1.9 }, { ahead: 1.6, up: 1.97 }) }),
  // the Mk XVI of the E wing, in inches, so its height gives its real span; the longer barrels are the cannon
  // the Griffon prototype, its four cannon where the model has their barrels
  // its two ShVAK cannon where the model has their barrels, over its engine cowling
  'la-5fn': plane('La-5FN', 'aircraft/lavochkin-la-5fn/model.glb', 3.336, nose.left, {
    propellerNames: propellers(1), physical: modelStatistics['la-5fn'],
    guns: [pair('shvak', 170, { ahead: 3.8, up: .512, side: .25 })] }),
  // the same airframe without its propeller blades: its three-bladed VISh-105V, 3.1 m across, drawn on its nose
  'la-5fn-2': plane('La-5FN 2', 'aircraft/lavochkin-la-5fn-2/model.glb', 3.295, nose.left, {
    physical: modelStatistics['la-5fn'], drawnPropeller: { blades: 3, across: 3.1, at: [0, 0, -4.19] },
    guns: [pair('shvak', 170, { ahead: 3.691, up: .542, side: .25 })] }),
  'spitfire-iv': plane('Spitfire Mk IV', 'aircraft/supermarine-spitfire-mk-iv/model.glb', 3.433, nose.left, {
    propellerNames: propellers(1), physical: modelStatistics['spitfire-iv'],
    guns: [pair('hispano', 120, { ahead: 3.287, up: -.201, side: 2.355 }), pair('hispano', 120, { ahead: 3.491, up: -.193, side: 2.509 })] }),
  'spitfire-xvi': plane('Spitfire Mk XVI', 'aircraft/supermarine-spitfire-xvi/model.glb', 3.309, nose.left, {
    propellerNames: propellers(1), physical: modelStatistics['spitfire-xvi'], bombs: 3,
    guns: [pair('hispano', 120, { ahead: 3.658, up: -.442, side: 2.258 }), pair('m2Browning', 250, { ahead: 3.424, up: -.427, side: 2.55 })] }),
  // the US Navy fighter, never over Yugoslavia; its propeller is not a part of its own, and its six Brownings sit in
  // its wings outboard of the bend
  'f4u-corsair-lowpoly': plane('F4U Corsair lowpoly', 'aircraft/vought-f4u-corsair-lowpoly/model.glb', 4.81, nose.right, {
    physical: modelStatistics['f4u-corsair'], bombs: 2, guns: [3, 3.3, 3.6].map(side => pair('m2Browning', 400, { ahead: 2.2, up: -.3, side })) }),
  // the ground-attack biplane of the invasion of Yugoslavia in April 1941, from a print STL; its two-bladed propeller
  // is set apart in its file
  'hs-123': plane('Hs 123', 'aircraft/henschel-hs-123/model.glb', 3.598, nose.ahead, {
    propellerNames: propellers(1), physical: modelStatistics['hs-123'], bombs: 4, guns: [pair('mg17', 500, { ahead: 2.5, up: .9, side: .12 })] }),
  // the Yugoslav biplane, built under licence by Ikarus, flown against the Partisans by the Croatian air force, from a
  // print STL; its two-bladed propeller is set apart in its file
  'potez-25': plane('Potez 25', 'aircraft/potez-25/model.glb', 3.66, nose.ahead, {
    propellerNames: propellers(1), physical: modelStatistics.potez, bombs: 4, guns: [pair('vickers', 500, { ahead: 2.6, up: 1.5, side: .15 })] }),
  // no gun of it fired ahead, and it carried no bombs
  storch: plane('Fieseler Storch', 'aircraft/fieseler-fi-156-storch/model.glb', 3.756, 0, { propellerNames: propellers(1),
    physical: modelStatistics.storch }),
  'spitfire-graphix': plane('Spitfire 1.0', 'aircraft/supermarine-spitfire-graphix/model.glb', 2.61, nose.ahead, {
    propellerNames: propellers(1), ...spitfireVc({ ahead: 2.35, up: -.47, side: 2 }, { ahead: 1.58, up: -.35 }) }),
  'ju-87-lowpoly': plane('Ju 87 lowpoly', 'aircraft/junkers-ju-87-lowpoly/model.glb', 4.177, nose.ahead, {
    propellerNames: ['Cylinder'], physical: modelStatistics['ju-87'], bombs: 5,
    guns: [pair('mg17', 500, { ahead: 3.5, up: -.34, side: 2.25 })] }),
  // copied as it came, not processed, as it never flew over Yugoslavia: off its origin, with SketchUp's lines, no guns
  'me-262': plane('Me 262', 'aircraft/messerschmitt-me-262/model.glb', 3.178, nose.left),
  // likewise copied as it came: the Soviet fighter of before the war, never over Yugoslavia; its height gives its real span, 9 m
  'i-16': plane('I-16', 'aircraft/polikarpov-i-16/model.glb', 2.764, nose.left),
  'ju-87-2': plane('Ju 87', 'aircraft/junkers-ju-87-stuka-2/model.glb', 4.165, nose.right, {
    propellerNames: propellers(1), physical: modelStatistics['ju-87'], bombs: 5,
    guns: [pair('mg17', 500, { ahead: 2.76, up: -.11, side: 1.96 })] }),
  // its three-bladed VDM propeller, 3.1 m across, drawn on its nose
  'bf-109-e3': plane('Bf 109 E-3', 'aircraft/messerschmitt-bf-109-e3/model.glb', 2.078, nose.ahead, {
    physical: modelStatistics['bf-109-e3'], drawnPropeller: { blades: 3, across: 3.1, at: [0, .575, -3.66] },
    guns: [pair('mg17', 1000, { ahead: 2.6, up: 1, side: .12 }), pair('mgff', 60, { ahead: 2.09, up: .38, side: 2.25 })] }),
  'g-50': plane('Fiat G.50', 'aircraft/fiat-g-50/model.glb', 3.372, 0, {
    propellerNames: ['Propeller'], physical: modelStatistics['g-50'], bombs: 2,
    guns: [pair('bredaSafat127', 150, { ahead: 2.2, up: .4, side: .15 })] }),
  'il-2': plane('Il-2', 'aircraft/ilyushin-il-2/model.glb', 3.857, nose.ahead, {
    propellerNames: propellers(1), physical: modelStatistics.il2, bombs: 4,
    guns: [pair('vya23', 150, { ahead: 3.42, up: -.08, side: 2.75 }), pair('shkas', 750, { ahead: 2.86, up: -.16, side: 2.25 })] }),
  // its rockets are not fired
  'il-2-rockets': plane('Il-2 sa raketama', 'aircraft/ilyushin-il-2-sturmovik/model.glb', 4.097, nose.right, {
    propellerNames: ['propeller_propeller001_17'], physical: modelStatistics.il2, bombs: 4,
    guns: [pair('vya23', 150, { ahead: 2.91, up: .19, side: 2.75 }), pair('shkas', 750, { ahead: 2.38, up: .11, side: 2.25 })] }),
}
