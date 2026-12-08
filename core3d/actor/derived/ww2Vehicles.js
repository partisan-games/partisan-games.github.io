import tankCondition from './tankCondition.js'
import { hits, toughness } from '/core/gameplay/durability.js'
import { paints } from './ww2/paints.js'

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
 * model, with its toughness class, the paint of its army in its time, and the shell of its gun, if it has one; another
 * model of the same type is a vehicle of its own (owner, 2026-12-03), but the same model in other markings is a look of
 * it (`looks`, the first its own model, each other with its `model`). `physicalModel` names its record in the model
 * statistics when that is not its own id.
 */
export const vehicles = {
  'panzer-38t': { name: 'Panzer 38(t)', kind: 'lightTank', paint: paints.dunkelgrau, shell: 'shell37',
    ...model('tank/panzer-38t/model.glb', 2.25, ahead, [0, 1.701, -2.139]) },
  'panzer-iii': { name: 'Panzer III', kind: 'mediumTank', paint: paints.dunkelgrau, shell: 'shell37',
    ...model('tank/panzer-III-detailed/model.glb', 2.5, ahead, [.01, 1.96, -2.86]) },
  // the heavier low-poly one, from its FBX (scripts/fbx-to-glb.py), with the crosses of glb-decals.py
  'panzer-iii-heavy': { name: 'Panzer III teški', kind: 'mediumTank', paint: paints.dunkelgrau, shell: 'shell37',
    ...model('tank/panzer-III-heavy/model.glb', 2.5, ahead, [-.059, 1.919, -2.825]) },
  'panzer-iii-lowpoly': { name: 'Panzer III lowpoly', kind: 'mediumTank', paint: paints.dunkelgrau, shell: 'shell37',
    ...model('tank/panzer-III-lowpoly/model.glb', 2.5, ahead, [0, 1.907, -2.525]) },
  // the Ausf. G with the 7.5 cm L/43, 2.68 m tall, from print STLs
  'panzer-iv': { name: 'Panzer IV', kind: 'mediumTank', paint: paints.dunkelgrau, shell: 'shell75',
    ...model('tank/panzer-iv/model.glb', 2.68, 0, [0, 2.036, -3.403]) },
  // the French Somua S35 with the cupola the Germans gave it, 2.62 m tall, from print STLs; also as the Partisans took
  // it from them, with red stars in place of the crosses (owner)
  'somua-s35': { name: 'Somua S35', kind: 'mediumTank', paint: paints.dunkelgrau, shell: 'shell37',
    ...model('tank/somua-s35/model.glb', 2.62, ahead, [.152, 1.977, -2.406]),
    looks: [{ id: 'nemacki', name: 'Nemački' },
      { id: 'partizanski', name: 'Partizanski', model: model('tank/somua-s35-partisan/model.glb', 2.62, ahead).model }] },
  // the French Renault R35, of which the Yugoslav army had 54 in 1941, 2.13 m tall, from print STLs
  // the Panzer I the NDH got from the Germans in 1942 against the Partisans, 1.72 m tall, from a print STL; its two
  // machine guns do not fire, as the pool fires no machine guns
  'panzer-i': { name: 'Panzer I', kind: 'lightTank', paint: paints.dunkelgrau, ...model('tank/panzer-i/model.glb', 1.72, -right) },
  // from SketchUp, along x in its file with its guns toward -x; its size gives it the real length and width of the Ausf. A
  tk3: { name: 'TK3', kind: 'lightTank', paint: paints.oliveDrab, ...model('tank/tk3/model.glb', 1.3) },
  'panzer-i-ausf-a': { name: 'Panzer I Ausf. A', physicalModel: 'panzer-i', kind: 'lightTank', paint: paints.dunkelgrau, ...model('tank/panzer-i-ausf-a/model.glb', 1.64, -right) },
  'renault-r35': { name: 'Renault R35', kind: 'lightTank', paint: paints.dunkelgrau, shell: 'shell37',
    ...model('tank/renault-r35/model.glb', 2.13, -right, [.052, 1.597, -.762]) },
  // the Hungarian Toldi I with its 20 mm gun, which went into the Bačka in April 1941, from print STLs; its size gives it
  // the real length of its hull, 4.75 m
  toldi: { name: 'Toldi', kind: 'lightTank', paint: paints.hungarianGreen, shell: 'cannon20',
    ...model('tank/toldi/model.glb', 2.21, ahead, [0, 1.773, -2.186]) },
  // the Italian L3 tankette with a long 20 mm gun in its casemate, 1.28 m tall, rebuilt from a Sketchfab model
  l3: { name: 'L3', kind: 'lightTank', paint: paints.italianGreyGreen, shell: 'cannon20',
    ...model('tank/l3/model.glb', 1.28, ahead, [-.352, .859, -1.965]) },
  // the Italian Semovente L40 da 47/32, which the Germans also took over in the Balkans in 1943, 1.63 m tall, from print
  // STLs
  'semovente-l40': { name: 'Semovente L40', kind: 'lightTank', paint: paints.italianGreyGreen, shell: 'shell37',
    ...model('tank/semovente-l40/model.glb', 1.63, ahead, [-.364, 1.555, -1.807]) },
  // the Italian Semovente M42 da 75/34, which the Germans took over in 1943 and led in the Balkans, 1.85 m tall, from
  // print STLs
  'semovente-m42': { name: 'Semovente M42', kind: 'mediumTank', paint: paints.italianSand, shell: 'shell75',
    ...model('tank/semovente-m42/model.glb', 1.85, ahead, [.086, 1.434, -2.657]) },
  // the Hungarian Zrínyi II assault gun with its 10.5 cm howitzer, 1.9 m tall, from a print STL; the pool's largest
  // shell stands for its own
  'zrinyi-ii': { name: 'Zrínyi II', kind: 'mediumTank', paint: paints.hungarianGreen, shell: 'shell75',
    ...model('tank/zrinyi-ii/model.glb', 1.9, ahead, [-.129, 1.405, -2.959]) },
  // the M3A3 Stuart of the Partisan 1st Tank Brigade with a captured German 7.5 cm Pak 40 in place of its turret, from
  // print STLs; its size gives it the real length of its hull, 4.53 m
  'm3a3-stuart-pak40': { name: 'Stuart sa Pak 40', kind: 'lightTank', paint: paints.oliveDrab, shell: 'shell75',
    ...model('tank/m3a3-stuart-pak40/model.glb', 2.831, -right, [-.004, 2.553, -2.791]) },
  // the same brigade's Stuart with a captured German 2 cm Flakvierling, flashing at the mouth of its lower left barrel;
  // its size gives it the real length, 4.53 m
  'm3a3-stuart-flak': { name: 'Stuart sa flakom', kind: 'lightTank', paint: paints.oliveDrab, shell: 'cannon20',
    ...model('tank/m3a3-stuart-flak/model.glb', 3.074, 0, [-.324, 1.998, -1.578]) },
  // the Soviet heavy tank, never confirmed in Yugoslavia, from 3ds Max; its size gives it the mean scale of its real
  // hull length and width, 6.77 and 3.07 m, and its 122 mm gun fires the heaviest shell of the pool
  'is-2-lowpoly': { name: 'IS-2 lowpoly', kind: 'heavyTank', paint: paints.green4BO, shell: 'shell75',
    ...model('tank/is-2-lowpoly/model.glb', 2.522, 0, [.016, 1.904, -4.99]) },
  // this one and the T-34-85, the small Sherman and the T-26 are longer and wider than their height gives, so their size
  // gives them their real length and width
  'tiger-i': { name: 'Tiger I', kind: 'heavyTank', paint: paints.dunkelgrau, shell: 'shell75',
    ...model('tank/tiger-i/model.fbx', 2.74, ahead, [.009, 2.076, -4.177]) },
  'panzer-ii-lowpoly': { name: 'Panzer II lowpoly', kind: 'lightTank', paint: paints.dunkelgrau, shell: 'cannon20',
    ...model('tank/panzer-ii-lowpoly/model.glb', 1.97, 0, [-.254, 1.669, -2.236]) },
  // the Ausf. E with the short 3.7 cm gun, 2.44 m tall, in 23 parts that the loader joins
  'panzer-iii-ausf-e': { name: 'Panzer III Ausf. E', physicalModel: 'panzer-iii', kind: 'mediumTank', paint: paints.dunkelgrau, shell: 'shell37',
    ...model('tank/panzer-III-ausf-e/model.glb', 2.44, ahead, [-.078, 1.849, -2.156]) },
  // the T-34 with the 76 mm gun
  't-34-lowpoly': { name: 'T-34 lowpoly', physicalModel: 't-34', kind: 'mediumTank', paint: paints.green4BO, shell: 'shell75',
    ...model('tank/t-34-lowpoly/model.glb', 2.45, ahead, [0, 2.01, -3.103]) },
  'tiger-i-lowpoly': { name: 'Tiger I lowpoly', kind: 'heavyTank', paint: paints.dunkelgrau, shell: 'shell75',
    ...model('tank/tiger-i-lowpoly/model.glb', 2.64, ahead, [0, 2.076, -3.98]) },
  // its 2 cm gun left of the middle of the turret, the cross on the turret's left side only
  'panzer-ii': { name: 'Panzer II', kind: 'lightTank', paint: paints.dunkelgrau, shell: 'cannon20',
    ...model('tank/panzer-ii/model.glb', 1.92, right, [-.469, 1.604, -1.897]) },
  'panzer-ii-lowpoly-2': { name: 'Panzer II lowpoly 2', kind: 'lightTank', paint: paints.dunkelgrau, shell: 'cannon20',
    ...model('tank/panzer-ii-lowpoly-2/model.glb', 2.11, -right, [-.182, 1.801, -1.963]) },
  'tiger-i-lowpoly-2': { name: 'Tiger I lowpoly 2', kind: 'heavyTank', paint: paints.dunkelgrau, shell: 'shell75',
    ...model('tank/tiger-i-lowpoly-2/model.glb', 2.71, -right, [0, 2.144, -4.137]) },
  // its drive sprockets are pictures on squares, whose corners would stick out of the tracks
  panther: { name: 'Panther', kind: 'mediumTank', paint: paints.dunkelgrau, shell: 'shell75',
    ...model('tank/panther-a/model.fbx', 2.99, 0, [-.011, 2.383, -4.443], { alphaTest: .5 }) },
  't-34-85': { name: 'T-34-85', kind: 'mediumTank', paint: paints.green4BO, shell: 'shell75',
    ...model('tank/t-34-85/model.glb', 2.457, 0, [.018, 1.894, -4.029]) },
  // it has an aerial above the turret, so its size reaches its tip and its hull stands 3 m wide
  't-34-85-zis-s-53': { name: 'T-34-85 ZiS-S-53', kind: 'mediumTank', paint: paints.green4BO, shell: 'shell75',
    ...model('tank/t-34-85-zis-s-53/model.glb', 4.004, right, [.02, 2.01, -4.093]) },
  // its gun sits right of the middle, as on the real one; its aerials reach above it, so its size gives it its real length
  // and width
  'stug-iii': { name: 'StuG III', kind: 'mediumTank', paint: paints.dunkelgrau, shell: 'shell75',
    ...model('tank/stug-iii/model.glb', 3.53, right, [.113, 1.456, -3.418]) },
  // its gun sits right of the middle, as on the real one
  'jagdpanzer-38t': { name: 'Jagdpanzer 38(t)', kind: 'mediumTank', paint: paints.dunkelgrau, shell: 'shell75',
    ...model('tank/jagdpanzer-38t/model.glb', 1.9, 0, [.35, 1.426, -3.088]) },
  // lower than the real one, so its size gives it its real length
  'su-85': { name: 'SU-85', kind: 'mediumTank', paint: paints.green4BO, shell: 'shell75', ...model('tank/su-85/model.glb', 1.962, 0, [.262, 1.374, -4.075]) },
  'panzer-iv-ausf-g': { name: 'Panzer IV G', physicalModel: 'panzer-iv', kind: 'mediumTank', paint: paints.dunkelgrau, shell: 'shell75',
    ...model('tank/panzer-iv-ausf-g/model.glb', 2.93, right, [.024, 1.966, -3.481]) },
  'tiger-i-ausf-h': { name: 'Tiger I H', physicalModel: 'tiger-i', kind: 'heavyTank', paint: paints.dunkelgrau, shell: 'shell75',
    ...model('tank/tiger-i-ausf-h/model.glb', 2.84, right, [-.059, 2.027, -4.113]) },
  'stug-iii-g': { name: 'StuG III G', physicalModel: 'stug-iii', kind: 'mediumTank', paint: paints.dunkelgrau, shell: 'shell75',
    ...model('tank/stug-iii-g/model.glb', 2.2, right, [.659, 1.23, -3.388]) },
  'isu-122': { name: 'ISU-122', kind: 'heavyTank', paint: paints.green4BO, shell: 'shell75',
    ...model('tank/isu-122/model.glb', 2.48, -right, [0, 1.809, -3.43]) },
  'isu-152': { name: 'ISU-152', kind: 'heavyTank', paint: paints.green4BO, shell: 'shell75', ...model('tank/isu-152/model.glb', 2.834, right, [.278, 1.818, -4.55]) },
  'su-76': { name: 'SU-76', kind: 'lightTank', paint: paints.green4BO, shell: 'shell75', ...model('tank/su-76/model.glb', 2.51, right, [-.201, 1.639, -2.237]) },
  // copied as it came: out of the catalogue, its 122 mm howitzer fires the largest shell the pool has
  'su-122': { name: 'SU-122', kind: 'mediumTank', paint: paints.green4BO, shell: 'shell75', ...model('tank/su-122/model.glb', 3.204, 0, [.141, 1.714, -3.474]) },
  't-26': { name: 'T-26', kind: 'lightTank', paint: paints.green4BO, shell: 'shell37', ...model('tank/t-26/model.glb', 2.18, right, [-.174, 1.739, -2.328]) },
  // the next three reach above their turret, by hatches or an aerial, so their size is more than their hull's real height
  'sherman-lowpoly': { name: 'Sherman M4 lowpoly', physicalModel: 'm4-sherman', kind: 'mediumTank', paint: paints.oliveDrab, shell: 'shell75',
    ...model('tank/m4-sherman-lowpoly/model.glb', 2.691, ahead, [0, 1.979, -2.917]) },
  'us-sherman': { name: 'Sherman M4', physicalModel: 'm4-sherman', kind: 'mediumTank', paint: paints.oliveDrab, shell: 'shell75',
    ...model('tank/sherman-us/model.glb', 3.653, right, [-.008, 2.205, -2.747]) },
  'sherman-v': { name: 'Sherman M4A4', physicalModel: 'm4a4-sherman', kind: 'mediumTank', paint: paints.oliveDrab, shell: 'shell75',
    ...model('tank/sherman-v/model.glb', 4.09, ahead, [-.012, 2.186, -2.729]) },
  // the M4A1 of the New Zealanders at Trieste, measured by its height, as its width gives the same scale
  'm4a1-sherman': { name: 'Sherman M4A1', kind: 'mediumTank', paint: paints.oliveDrab, shell: 'shell75',
    ...model('tank/m4a1-sherman/model.glb', 2.74, -right, [0, 2.169, -2.706]) },
  // an M4A3, which no source puts with the New Zealanders at Trieste, measured by its height, as its length gives the same scale
  'm4a3-sherman': { name: 'Sherman M4A3', kind: 'mediumTank', paint: paints.oliveDrab, shell: 'shell75',
    ...model('tank/m4a3-sherman/model.glb', 2.74, -right, [0, 2.154, -2.626]) },
  // the 76 mm Sherman, which no source puts in Yugoslavia, modelled in inches, so its size is its height in them
  'sherman-76-lowpoly': { name: 'Sherman 76 lowpoly', kind: 'mediumTank', paint: paints.oliveDrab, shell: 'shell75',
    ...model('tank/sherman-76-lowpoly/model.glb', 2.818, -right, [0, 2.216, -3.434]) },
  // part of its hull faces inward in its file, so it is drawn from both sides
  'sdkfz-222': { name: 'Sd.Kfz. 222', kind: 'armoredCar', paint: paints.dunkelgrau, shell: 'cannon20',
    ...model('vehicle/armored-car/sdkfz-222/model.glb', 2.17, right, [-.004, 1.922, -1.39]) },
  'sdkfz-222-2': { name: 'Sd.Kfz. 222 (2)', physicalModel: 'sdkfz-222', kind: 'armoredCar', paint: paints.dunkelgrau, shell: 'cannon20',
    ...model('vehicle/armored-car/sdkfz-222-2/model.glb', 3.11, right, [-.03, 1.725, -1.655]) },
  'sdkfz-222-3': { name: 'Sd.Kfz. 222 (3)', physicalModel: 'sdkfz-222', kind: 'armoredCar', paint: paints.dunkelgrau, shell: 'cannon20',
    ...model('vehicle/armored-car/sdkfz-222-3/model.glb', 2.38, ahead, [.047, 1.583, -1.515]) },
  // it and the two trucks after the GAZ-AAA reach their real length and width
  'sdkfz-231': { name: 'Sd.Kfz. 231', kind: 'armoredCar', paint: paints.dunkelgrau, shell: 'cannon20',
    ...model('vehicle/armored-car/sdkfz-231/model.glb', 2.321, right, [.018, 2.059, -2.655]) },
  // the support car of the reconnaissance battalions with the short 7.5 cm gun, from SketchUp; its size gives it the
  // mean scale of its real length and width, 5.85 and 2.2 m
  'sdkfz-233-lowpoly': { name: 'Sd.Kfz. 233 lowpoly', kind: 'armoredCar', paint: paints.dunkelgrau, shell: 'shell75',
    ...model('vehicle/armored-car/sdkfz-233-lowpoly/model.glb', 2.086, 0, [.249, 1.82, -2.351]) },
  // its 5 cm gun fires the lighter shell; its size gives it its real length and width
  'sdkfz-234-puma': { name: 'Puma', kind: 'armoredCar', paint: paints.dunkelgrau, shell: 'shell37',
    ...model('vehicle/armored-car/sdkfz-234-puma/model.glb', 2.243, 0, [.017, 1.87, -3.426]) },
  // Hungarian, at the invasion of Yugoslavia in April 1941; it fires its 20 mm anti-tank rifle, not the machine gun
  // beside it, and its size gives it its real length and width
  'csaba-39m': { name: 'Csaba', kind: 'armoredCar', paint: paints.hungarianGreen, shell: 'cannon20',
    ...model('vehicle/armored-car/csaba-39m/model.glb', 2.374, right, [-.216, 1.973, -1.908]) },
  // Italian, in German markings and camouflage, as the Germans took it over in 1943; lower than the real one, so its
  // size gives it its real length and width
  'ab-41': { name: 'AB 41', kind: 'armoredCar', paint: paints.dunkelgrau, shell: 'cannon20',
    ...model('vehicle/armored-car/ab-41/model.glb', 2.345, -right, [-.006, 2.118, -2.503]) },
  // its turret carries a machine gun, which the pool does not fire
  // French, of 1937, also taken over by the Germans, in their dark grey; its aerials reach above the turret
  'panhard-178': { name: 'Panhard 178', kind: 'armoredCar', paint: paints.dunkelgrau, shell: 'shell37',
    ...model('vehicle/armored-car/panhard-178/german-dunkelgrau.glb', 2.777, right, [.002, 1.775, -2.229]) },
  // an armoured half-track with ten rocket tubes, which the pool does not fire; its use in Yugoslavia is unconfirmed
  'panzerwerfer-42': { name: 'Panzerwerfer 42', kind: 'armoredCar', paint: paints.dunkelgrau,
    ...model('vehicle/armored-car/panzerwerfer-42/model.glb', 2.5, right) },
  'sdkfz-250': { name: 'Sd.Kfz. 250', kind: 'armoredCar', paint: paints.dunkelgrau, ...model('vehicle/armored-car/sdkfz-250/model.glb', 2.02, ahead) },
  'sdkfz-251': { name: 'Sd.Kfz. 251', kind: 'armoredCar', paint: paints.dunkelgrau, ...model('vehicle/armored-car/sdkfz-251/model.glb', 2.141, ahead) },
  // the eight-wheeled cars from print STLs, with frame aerials; their size gives them the real length, 5.9 m: the 232
  // with its 2 cm gun, the 263 radio car with a fixed superstructure and a machine gun the pool does not fire
  'sdkfz-232-8rad': { name: 'Sd.Kfz. 232 (8-Rad)', kind: 'armoredCar', paint: paints.dunkelgrau, shell: 'cannon20',
    ...model('vehicle/armored-car/sdkfz-232-8rad/model.glb', 3.06, -right, [.071, 2.019, -2.346]) },
  'sdkfz-263-8rad': { name: 'Sd.Kfz. 263 (8-Rad)', kind: 'armoredCar', paint: paints.dunkelgrau,
    ...model('vehicle/armored-car/sdkfz-263-8rad/model.glb', 2.96, -right) },
  'ba-20': { name: 'BA-20', kind: 'armoredCar', paint: paints.dunkelgrau,
    ...model('vehicle/armored-car/ba-20/model.glb', 2.19, 0, [.078, 1.78, -.207]) },
  'ba-64': { name: 'BA-64', kind: 'armoredCar', paint: paints.green4BO, ...model('vehicle/armored-car/ba-64/model.glb', 1.9) },
  // the tracked motorcycle, without its driver, from a print STL; its size gives it the real length, 3 m
  kettenkrad: { name: 'Kettenkrad', kind: 'car', paint: paints.dunkelgrau, ...model('vehicle/kettenkrad/model.glb', 1.236, -right) },
  'kettenkrad-2': { name: 'Kettenkrad (2)', physicalModel: 'kettenkrad', kind: 'car', paint: paints.dunkelgrau, ...model('vehicle/kettenkrad-2/model.glb', 1.24) },
  'sdkfz-250-11': { name: 'Sd.Kfz. 250/11', physicalModel: 'sdkfz-250', kind: 'armoredCar', paint: paints.dunkelgrau, shell: 'cannon20',
    ...model('vehicle/armored-car/sdkfz-250-11/model.glb', 2.26, -right, [-.05, 1.69, -1.51]) },
  // not on the Yugoslav theatre, kept as they came (outOfWar)
  wespe: { name: 'Wespe', kind: 'mediumTank', paint: paints.dunkelgrau, ...model('tank/wespe/model.glb', 2.3, right) },
  'sdkfz-7-2': { name: 'Sd.Kfz. 7/2', kind: 'armoredCar', paint: paints.dunkelgrau, ...model('vehicle/armored-car/sdkfz-7-2/model.glb', 2.62, right) },
  'sdkfz-8-flak-18': { name: 'Sd.Kfz. 8 sa Flak 18', kind: 'armoredCar', paint: paints.dunkelgrau,
    ...model('vehicle/armored-car/sdkfz-8-flak-18/model.glb', 2.77) },
  'stuig-33b': { name: 'StuIG 33B', kind: 'mediumTank', paint: paints.dunkelgrau, ...model('tank/stuig-33b/model.glb', 2.3, -right) },
  't-28': { name: 'T-28', kind: 'mediumTank', paint: paints.green4BO, ...model('tank/t-28/model.glb', 2.82, -right) },
  't-40': { name: 'T-40', kind: 'lightTank', paint: paints.green4BO, ...model('tank/t-40/model.glb', 1.9, -right) },
  't-60': { name: 'T-60', kind: 'lightTank', paint: paints.green4BO, ...model('tank/t-60/model.glb', 1.75, right) },
  't-70': { name: 'T-70', kind: 'lightTank', paint: paints.green4BO, ...model('tank/t-70/model.glb', 2.04, right) },
  jagdpanther: { name: 'Jagdpanther', kind: 'heavyTank', paint: paints.dunkelgrau, ...model('tank/jagdpanther/model.glb', 2.71, right) },
  kubelwagen: { name: 'Kübelwagen', kind: 'car', paint: paints.dunkelgrau, ...model('vehicle/car/kubelwagen/model.fbx', 1.676) },
  // the amphibious Volkswagen Typ 166; its size gives it the real length, 3.83 m
  schwimmwagen: { name: 'Schwimmwagen', kind: 'car', paint: paints.dunkelgrau, ...model('vehicle/car/schwimmwagen/model.glb', 1.47, ahead) },
  'volkswagen-82e': { name: 'Volkswagen 82E', kind: 'car', paint: paints.dunkelgrau, ...model('vehicle/car/volkswagen-typ-82e/model.fbx', 1.448) },
  // its size gives it the real wheelbase, 2.63 m
  'ford-model-a': { name: 'Ford Model A', kind: 'car', paint: paints.carBlack, ...model('vehicle/car/ford-model-a/model.glb', 1.866, ahead) },
  // a sedan, its size giving it the real wheelbase, 2.63 m
  'ford-model-a-sedan': { name: 'Ford A limuzina', kind: 'car', paint: paints.carBlack, ...model('vehicle/car/ford-model-a-sedan/model.glb', 1.827, ahead) },
  // the jeeps, each another model of the Willys MB, one with its canvas top up, one paper-like with painted shadows; their sizes give them the real length
  // and width, 3.35 and 1.57 m, the detailed one's to the tip of its aerial
  'willys-mb': { name: 'Willys MB', kind: 'car', paint: paints.oliveDrab, ...model('vehicle/car/willys-mb/model.glb', 1.572, ahead) },
  'willys-mb-top': { name: 'Willys MB sa krovom', kind: 'car', paint: paints.oliveDrab, ...model('vehicle/car/willys-mb-top/model.glb', 1.648, ahead) },
  'willys-mb-detailed': { name: 'Willys MB detaljni', kind: 'car', paint: paints.oliveDrab, ...model('vehicle/car/willys-mb-detailed/model.glb', 2.532, right) },
  'willys-mb-paper': { name: 'Willys MB papirni', kind: 'car', paint: paints.oliveDrab, ...model('vehicle/car/willys-mb-paper/model.glb', 1.631, ahead) },
  'gaz-aaa': { name: 'GAZ-AAA', kind: 'truck', paint: paints.green4BO, ...model('vehicle/truck/GAZ-AAA.fbx', 2.004, ahead) },
  'opel-blitz-2': { name: 'Opel Blitz (2)', physicalModel: 'opel-blitz', kind: 'truck', paint: paints.dunkelgrau, ...model('vehicle/truck/opel-blitz-2/model.glb', 2.075, ahead) },
  'opel-blitz-sanitet': { name: 'Sanitetski Blitz', kind: 'truck', paint: paints.dunkelgrau, ...model('vehicle/truck/opel-blitz-ambulance/model.glb', 3.122, right) },
  'zis-5': { name: 'ZIS-5', kind: 'truck', paint: paints.green4BO, ...model('vehicle/truck/zis-5/model.glb', 2.907, right) },
  // the BM-13 rocket launcher on a ZIS-6, its size giving the truck its real length, 6.06 m; the pool fires no rockets
  katyusha: { name: 'Katjuša', kind: 'truck', paint: paints.green4BO, ...model('vehicle/truck/katyusha/model.glb', 2.52, ahead) },
  // the light lorry of the Italian army; its size gives it the real wheelbase, 3.05 m
  // the Italian Fiat 626 that towed the leFH 18M of the 2nd battalion of artillery regiment 51 near Vlasenica in 1943,
  // from print STLs; also with its canvas on (owner rule: shapes of one model are its looks)
  'fiat-626': { name: 'Fiat 626', kind: 'truck', paint: paints.italianGreyGreen, ...model('vehicle/truck/fiat-626/model.glb', 2.39),
    looks: [{ id: 'otvoren', name: 'Otvoren' },
      { id: 'cerada', name: 'Pod ceradom', model: model('vehicle/truck/fiat-626-cerada/model.glb', 2.71).model }] },
  'fiat-618': { name: 'Fiat 618', kind: 'truck', paint: paints.italianGreyGreen, ...model('vehicle/truck/fiat-618/model.glb', 1.93, right) },
  goliath: { name: 'Goliath', kind: 'mine', paint: paints.dunkelgrau, ...model('vehicle/goliath/model.glb', .535, right) },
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
export const models = Object.values(vehicles)
  .flatMap(({ model: made, looks = [] }) => [made, ...looks.flatMap(look => look.model ?? [])])
