import tankCondition from './tankCondition.js'
import { hits, toughness } from '/core/gameplay/durability.js'

/**
 * A model as a game loads it, measured in three.js: `size` is the vehicle's real height in metres, `angle` turns its
 * front to -z, as the character view expects, and `muzzle` is where its gun's flash comes out, the middle of the mouth
 * of its barrel, which on a short gun stays behind the front of the hull; `made` adds what its file needs to load, as
 * `alphaTest` for parts drawn as pictures with transparent corners. No game moves a pool vehicle's parts apart, so each
 * of its materials is one draw.
 */
const model = (file, size, angle = 0, muzzle, made) =>
  ({ model: { file, size, angle, fitVisible: true, mergeStill: true, ...made }, muzzle })

const ahead = Math.PI, right = Math.PI / 2

/**
 * The vehicles of the Second World War the project has models of and no game uses yet: a pool for games. Each is one
 * model, with its toughness class and the shell of its gun, if it has one; another model of the same type is a vehicle
 * of its own (owner, 2026-12-03).
 */
export const vehicles = {
  'panzer-38t': { name: 'Panzer 38(t)', kind: 'lightTank', shell: 'shell37',
    ...model('tank/panzer-38t/model.glb', 2.25, ahead, [0, 1.701, -2.139]) },
  'panzer-iii': { name: 'Panzer III', kind: 'mediumTank', shell: 'shell37',
    ...model('tank/panzer-III-detailed/model.glb', 2.5, ahead, [.01, 1.96, -2.86]) },
  'panzer-iii-fbx': { name: 'Panzer III teški', kind: 'mediumTank', shell: 'shell37',
    ...model('tank/panzer-III.fbx', 2.5, ahead, [-.059, 1.919, -2.825]) },
  // this one and the T-34-85, the small Sherman and the T-26 are longer and wider than their height gives, so their size
  // gives them their real length and width
  'tiger-i': { name: 'Tiger I', kind: 'heavyTank', shell: 'shell75',
    ...model('tank/tiger-i/model.fbx', 2.74, ahead, [.009, 2.076, -4.177]) },
  // its drive sprockets are pictures on squares, whose corners would stick out of the tracks
  panther: { name: 'Panther', kind: 'mediumTank', shell: 'shell75',
    ...model('tank/panther-a/model.fbx', 2.99, 0, [-.011, 2.383, -4.443], { alphaTest: .5 }) },
  't-34-85': { name: 'T-34-85', kind: 'mediumTank', shell: 'shell75',
    ...model('tank/t-34-85/model.glb', 2.457, 0, [.018, 1.894, -4.029]) },
  // it has an aerial above the turret, so its size reaches its tip and its hull stands 3 m wide
  't-34-85-zis-s-53': { name: 'T-34-85 ZiS-S-53', kind: 'mediumTank', shell: 'shell75',
    ...model('tank/t-34-85-zis-s-53/model.glb', 4.004, right, [.02, 2.01, -4.093]) },
  // its gun sits right of the middle, as on the real one; its aerials reach above it, so its size gives it its real length
  // and width
  'stug-iii': { name: 'StuG III', kind: 'mediumTank', shell: 'shell75',
    ...model('tank/stug-iii/model.glb', 3.53, right, [.113, 1.456, -3.418]) },
  // lower than the real one, so its size gives it its real length
  'su-85': { name: 'SU-85', kind: 'mediumTank', shell: 'shell75', ...model('tank/su-85/model.glb', 1.962, 0, [.262, 1.374, -4.075]) },
  't-26': { name: 'T-26', kind: 'lightTank', shell: 'shell37', ...model('tank/t-26/model.glb', 2.18, right, [-.174, 1.739, -2.328]) },
  // the next three reach above their turret, by hatches or an aerial, so their size is more than their hull's real height
  'sherman-lowpoly': { name: 'M4 Sherman lowpoly', kind: 'mediumTank', shell: 'shell75',
    ...model('tank/m4-sherman-lowpoly/model.glb', 2.691, ahead, [0, 1.979, -2.917]) },
  'us-sherman': { name: 'US Sherman', kind: 'mediumTank', shell: 'shell75',
    ...model('tank/sherman-us/model.glb', 3.653, right, [-.008, 2.205, -2.747]) },
  'sherman-v': { name: 'Sherman V', kind: 'mediumTank', shell: 'shell75',
    ...model('tank/sherman-v/model.glb', 4.09, ahead, [-.012, 2.186, -2.729]) },
  // part of its hull faces inward in its file, so it is drawn from both sides
  'sdkfz-222': { name: 'Sd.Kfz. 222', kind: 'armoredCar', shell: 'cannon20',
    ...model('vehicle/armored-car/sdkfz-222/model.glb', 2.17, right, [-.004, 1.922, -1.39]) },
  // it and the two trucks after the GAZ-AAA reach their real length and width
  'sdkfz-231': { name: 'Sd.Kfz. 231', kind: 'armoredCar', shell: 'cannon20',
    ...model('vehicle/armored-car/sdkfz-231/model.glb', 2.321, right, [.018, 2.059, -2.655]) },
  // its 5 cm gun fires the lighter shell; its size gives it its real length and width
  'sdkfz-234-puma': { name: 'Puma', kind: 'armoredCar', shell: 'shell37',
    ...model('vehicle/armored-car/sdkfz-234-puma/model.glb', 2.243, 0, [.017, 1.87, -3.426]) },
  // Hungarian, at the invasion of Yugoslavia in April 1941; it fires its 20 mm anti-tank rifle, not the machine gun
  // beside it, and its size gives it its real length and width
  'csaba-39m': { name: 'Csaba', kind: 'armoredCar', shell: 'cannon20',
    ...model('vehicle/armored-car/csaba-39m/model.glb', 2.374, right, [-.216, 1.973, -1.908]) },
  // its turret carries a machine gun, which the pool does not fire
  // French, of 1937, also taken over by the Germans, in their dark grey; its aerials reach above the turret
  'panhard-178': { name: 'Panhard 178', kind: 'armoredCar', shell: 'shell37',
    ...model('vehicle/armored-car/panhard-178/german-dunkelgrau.glb', 2.777, right, [.002, 1.775, -2.229]) },
  // an armoured half-track with ten rocket tubes, which the pool does not fire; its use in Yugoslavia is unconfirmed
  'panzerwerfer-42': { name: 'Panzerwerfer 42', kind: 'armoredCar',
    ...model('vehicle/armored-car/panzerwerfer-42/model.glb', 2.5, right) },
  'sdkfz-250': { name: 'Sd.Kfz. 250', kind: 'armoredCar', ...model('vehicle/armored-car/sdkfz-250/model.glb', 2.02, ahead) },
  'sdkfz-251': { name: 'Sd.Kfz. 251', kind: 'armoredCar', ...model('vehicle/armored-car/sdkfz-251/model.glb', 2.141, ahead) },
  'ba-64': { name: 'BA-64', kind: 'armoredCar', ...model('vehicle/armored-car/ba-64/model.glb', 1.9) },
  kubelwagen: { name: 'Kübelwagen', kind: 'car', ...model('vehicle/car/kubelwagen/model.fbx', 1.676) },
  'volkswagen-82e': { name: 'Volkswagen 82E', kind: 'car', ...model('vehicle/car/volkswagen-typ-82e/model.fbx', 1.448) },
  // its size gives it the real wheelbase, 2.63 m
  'ford-model-a': { name: 'Ford Model A', kind: 'car', ...model('vehicle/car/ford-model-a/model.glb', 1.866, ahead) },
  // a sedan, its size giving it the real wheelbase, 2.63 m
  'ford-model-a-sedan': { name: 'Ford A limuzina', kind: 'car', ...model('vehicle/car/ford-model-a-sedan/model.glb', 1.827, ahead) },
  'gaz-aaa': { name: 'GAZ-AAA', kind: 'truck', ...model('vehicle/truck/GAZ-AAA.fbx', 2.004, ahead) },
  'opel-blitz-sanitet': { name: 'Sanitetski Blitz', kind: 'truck', ...model('vehicle/truck/opel-blitz-ambulance/model.glb', 3.122, right) },
  'zis-5': { name: 'ZIS-5', kind: 'truck', ...model('vehicle/truck/zis-5/model.glb', 2.907, right) },
  // the light lorry of the Italian army; its size gives it the real wheelbase, 3.05 m
  'fiat-618': { name: 'Fiat 618', kind: 'truck', ...model('vehicle/truck/fiat-618/model.glb', 1.93, right) },
  goliath: { name: 'Goliath', kind: 'mine', ...model('vehicle/goliath/model.glb', .535, right) },
}

/** How fast each class drives, as the Hotchkiss and the Renault of the games do. */
const speeds = { lightTank: 2, mediumTank: 2, heavyTank: 2, armoredCar: 3, car: 3, truck: 3, mine: 1 }

/** How the vehicle `id` looks and fights: a body of its class, whose gun, if it has one, fires as its shot. */
export function descriptionOf(id) {
  const { kind, shell, model, muzzle } = vehicles[id]
  const body = { speed: speeds[kind], ...toughness(kind) }
  const description = { model, animDict: {}, partMotion: tankCondition(), deathPose: 'armor', body }
  if (!shell) return description
  const { damage } = hits[shell]
  return { ...description, attackSound: 'cannon-shot.mp3', attackProfile: 'cannon', cannonFlash: { muzzle },
    body: { ...body, damage: [damage, damage], reach: 40, strikeHeight: muzzle[1], strikeAhead: -muzzle[2], actions: { attack: .8 } } }
}

/** Every model the pool loads. */
export const models = Object.values(vehicles).map(({ model: made }) => made)
