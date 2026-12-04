import { modelStatistics } from '/core/gameplay/modelStatistics.js'

const nose = { ahead: Math.PI, left: -Math.PI / 2, right: Math.PI / 2 }

/** The `count` propellers a model's file names Propeller_1, Propeller_2… */
const propellers = count => Array.from({ length: count }, (_, i) => `Propeller_${i + 1}`)

/**
 * A plane as a game loads it, measured in three.js: `size` is the height of the whole model that makes its wingspan the
 * real one, `angle` turns its nose to -z, as the game flies it, and `propellerNames` are its parts that turn as one.
 */
function plane(name, file, size, angle, propellerNames = [], physical) {
  const body = { file, size, angle }
  return { name, models: [body], description: { model: body, propellerNames, ...physical && { physical } } }
}

/**
 * The warplanes of the Second World War the project has models of and no game flies yet: a pool for games, each flown
 * as a fighter is; another model of a type the project has is a plane of its own (owner, 2026-12-03). The small
 * Spitfire and the Bf 109 E-3 turn no propellers, as theirs are not parts of their own.
 */
export const aircraft = {
  'fw-190': plane('Fw 190', 'aircraft/focke-wulf-fw-190/model.glb', 2.273, nose.ahead, ['Plane007_0', 'Circle002_0'],
    modelStatistics['fw-190']),
  'p-51': plane('P-51 Mustang', 'aircraft/north-american-p-51-mustang/model.glb', 3.274, nose.ahead, ['Nose_6']),
  'p-38': plane('P-38 Lightning', 'aircraft/lockheed-p-38-lightning/model.glb', 3.005, nose.left, propellers(2)),
  'yak-9': plane('Jak-9', 'aircraft/yakovlev-yak-9/model.glb', 2.797, nose.right, ['Yak-9_Propellor_0']),
  'ju-88': plane('Ju 88', 'aircraft/junkers-ju-88/model.glb', 4.611, nose.ahead, propellers(2)),
  'spitfire-lowpoly': plane('Spitfire lowpoly', 'aircraft/supermarine-spitfire-lowpoly/model.glb', 2.303, nose.right),
  'b-25-lowpoly': plane('B-25 lowpoly', 'aircraft/north-american-b-25-mitchell-lowpoly/model.glb', 4.799, nose.right, propellers(2),
    modelStatistics['b-25']),
  'bf-110': plane('Bf 110', 'aircraft/messerschmitt-bf-110/model.glb', 4.165, nose.ahead, propellers(2), modelStatistics['bf-110']),
  'hs-129': plane('Hs 129', 'aircraft/henschel-hs-129/model.glb', 3.501, nose.right, propellers(2), modelStatistics['hs-129']),
  'he-111-lowpoly': plane('He 111 lowpoly', 'aircraft/heinkel-he-111-lowpoly/model.glb', 4.603, nose.ahead, propellers(2),
    modelStatistics['he-111']),
  // its file has it turned 116° off its nose
  'he-70': plane('He 70', 'aircraft/heinkel-he-70/model.glb', 3.725, -2.027, ['VINT-FACES'], modelStatistics['he-70']),
  'bf-109-lowpoly': plane('Bf 109 lowpoly', 'aircraft/messerschmitt-bf-109-lowpoly/model.glb', 3.447, nose.ahead, ['Propeller'],
    modelStatistics['bf-109']),
  storch: plane('Fieseler Storch', 'aircraft/fieseler-fi-156-storch/model.glb', 3.756, 0, propellers(1)),
  'spitfire-graphix': plane('Spitfire 1.0', 'aircraft/supermarine-spitfire-graphix/model.glb', 2.61, nose.ahead, propellers(1)),
  'ju-87-lowpoly': plane('Ju 87 lowpoly', 'aircraft/junkers-ju-87-lowpoly/model.glb', 4.177, nose.ahead, ['Cylinder']),
  'bf-109-e3': plane('Bf 109 E-3', 'aircraft/messerschmitt-bf-109-e3/model.glb', 2.078, nose.ahead, [], modelStatistics['bf-109-e3']),
  'g-50': plane('Fiat G.50', 'aircraft/fiat-g-50/model.glb', 3.372, 0, ['Propeller'], modelStatistics['g-50']),
  'il-2': plane('Il-2', 'aircraft/ilyushin-il-2/model.glb', 3.857, nose.ahead, propellers(1), modelStatistics.il2),
  'il-2-rockets': plane('Il-2 sa raketama', 'aircraft/ilyushin-il-2-sturmovik/model.glb', 4.097, nose.right,
    ['propeller_propeller001_17'], modelStatistics.il2),
}
