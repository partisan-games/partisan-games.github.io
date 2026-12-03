import * as THREE from 'three'
import { infantryWeapons } from './partisanLooks.js'
import { description as soldier } from './Soldier.js'
import shapeM33 from './shapeM33.js'
import soldierFace from './soldierFace.js'
import { murgeInfantry, murgeMachineGunner } from '/core/actor/uniforms.js'
import withDefaultLook from '/core/actor/withDefaultLook.js'
import { accessory, wearAccessory } from '/core3d/actor/characters/accessories.js'

const model = { ...soldier.model, size: 1.74, fitVisible: true, animDict: {} }
const box = new THREE.BoxGeometry(1, 1, 1)
const roll = new THREE.CylinderGeometry(.5, .5, 1, 12)
const wool = new THREE.MeshLambertMaterial({ color: 0x58604f })
const leather = new THREE.MeshLambertMaterial({ color: 0x594534 })
const canvas = new THREE.MeshLambertMaterial({ color: 0x807b59 })
const collarBlack = new THREE.MeshLambertMaterial({ color: 0x171816 })
const collarRed = new THREE.MeshLambertMaterial({ color: 0x8a2422 })
const collarWhite = new THREE.MeshLambertMaterial({ color: 0xe2dfd0 })
const collarSilver = new THREE.MeshLambertMaterial({ color: 0xd8d7ca })
const starShape = new THREE.Shape()
for (let i = 0; i < 10; i++) {
  const angle = Math.PI / 2 + i * Math.PI / 5
  const radius = i % 2 ? .42 : 1
  const x = Math.cos(angle) * radius, y = Math.sin(angle) * radius
  if (i) starShape.lineTo(x, y)
  else starShape.moveTo(x, y)
}
starShape.closePath()
const star = new THREE.ShapeGeometry(starShape)
// Multipliers for the original skin texture, sampled from the matching portrait's cheeks.
const skinTones = [
  0xfff7f1, 0xf2e7df, 0xf3e6dc, 0xfff5ed, 0xeee0d7,
  0xf7ebe2, 0xf2e5dc, 0xebddd4, 0xfff7f2, 0xf1e3da,
]

// Dimensions are metres in the bone's local axes, independent of the imported FBX scale.
function equipment(boneName, pieces) {
  return figure => {
    const bone = figure.getObjectByName('mixamorig' + boneName)
    const kit = new THREE.Group()
    kit.scale.setScalar(1 / bone.getWorldScale(new THREE.Vector3()).x)
    for (const [geometry, material, size, position, angle = 0] of pieces) {
      const piece = new THREE.Mesh(geometry, material)
      piece.scale.fromArray(size)
      piece.position.fromArray(position)
      piece.rotation.z = angle
      piece.castShadow = true
      kit.add(piece)
    }
    bone.add(kit)
    return kit
  }
}

// Infantry wore the Murge regimental patch; the divisional MG battalion had its own patch.
function murgeCollar(figure, machineGunner) {
  const bone = figure.getObjectByName('mixamorigNeck')
  const marks = new THREE.Group()
  marks.scale.setScalar(1 / bone.getWorldScale(new THREE.Vector3()).x)
  for (const side of [-1, 1]) {
    const tab = new THREE.Group()
    // Sit on top of the jacket collar; the previous 44 mm patch was hidden in the mesh.
    tab.position.set(-.119, -.045, side * .058)
    tab.rotation.y = side * .18

    if (machineGunner) {
      const field = new THREE.Mesh(box, collarRed)
      field.scale.set(.006, .068, .032)
      field.castShadow = true
      tab.add(field)
      for (const y of [.007, .021]) {
        const stripe = new THREE.Mesh(box, collarWhite)
        stripe.scale.set(.0065, .005, .033)
        stripe.position.set(-.0005, y, 0)
        tab.add(stripe)
      }
    } else
      for (const [material, z] of [
        [collarBlack, -.011], [collarRed, 0], [collarBlack, .011],
      ]) {
        const stripe = new THREE.Mesh(box, material)
        stripe.scale.set(.006, .068, .011)
        stripe.position.z = z
        stripe.castShadow = true
        tab.add(stripe)
      }

    const badge = new THREE.Mesh(star, collarSilver)
    badge.scale.setScalar(.0095)
    badge.position.set(-.0065, -.019, 0)
    badge.rotation.y = -Math.PI / 2
    tab.add(badge)
    marks.add(tab)
  }
  bone.add(marks)
  return marks
}

const blanket = equipment('Spine2', [
  [roll, wool, [.16, .46, .16], [0, .065, -.16], Math.PI / 2],
  ...[-.14, .14].map(x => [roll, leather, [.166, .027, .166], [x, .065, -.16], Math.PI / 2]),
])
const satchel = equipment('Hips', [
  [box, canvas, [.11, .23, .23], [-.205, -.055, -.015]],
  [box, leather, [.117, .07, .238], [-.205, .031, -.015]],
])
const pouches = equipment('Hips', [-1, 1].flatMap(side => [0, 1].map(i =>
  [box, leather, [.078, .12, .065], [side * (.065 + i * .083), .04, .13 - i * .024]])))

const { rifle, mp40, mg } = infantryWeapons
/** The Italian guns of the Murge division of 1943, for which the shared models stand in. */
const italianFirearms = new Map([[rifle, 'carcanoM91'], [mp40, 'mab38'], [mg, 'breda30']])

/**
 * The one colour of each part of the Murge division's uniform, worn the same by all of them (owner, 2026-12-03), as
 * multipliers of the model's own textures: the middle of the shades its ten soldiers had each.
 */
const grigioverde = { jacket: 0x899280, trousers: 0x788072, helmet: 0x6e7767 }

/** The faces of the Italian soldiers: a painted portrait each, and the shape of the head under it. */
export const italianFaces = [
  { portrait: 0, jaw: .23, nose: -.007, chin: -.004 }, { portrait: 1, jaw: -.18, nose: .016, chin: .009 },
  { portrait: 2, jaw: .1, nose: .014, chin: .004 }, { portrait: 3, jaw: -.22, nose: -.008, chin: .012 },
  { portrait: 4, jaw: .25, nose: .008, chin: .008 }, { portrait: 5, jaw: -.12, nose: .01, chin: -.007 },
  { portrait: 6, jaw: .26, nose: .018, chin: -.005 }, { portrait: 7, jaw: -.17, nose: .006, chin: .014 },
  { portrait: 8, jaw: .13, nose: -.012, chin: -.009 }, { portrait: 9, jaw: -.06, nose: .017, chin: .007 },
]

/** The accessories an Italian soldier carries over his uniform; his greatcoat looked bad (owner, 2026-12-03). */
export const italianKits = {
  pouches: accessory('torbice', 'Torbice', [], pouches),
  satchel: accessory('torba', 'Torba', [], satchel),
  blanket: accessory('cebe', 'Ćebe', [], blanket),
}

/** The branches of the Murge division, each with its own collar patches. */
export const italianBranches = {
  infantry: { uniform: murgeInfantry, machineGunner: false },
  machineGuns: { uniform: murgeMachineGunner, machineGunner: true },
}

/** The guns an Italian soldier can hold. */
export const italianWeapons = { rifle, mp40, mg }

/**
 * An Italian soldier of the Murge division, of his `face`, `branch` and `weapon` and the `kits` he carries, each chosen
 * on its own.
 */
export function italianSoldier({ face = italianFaces[0], kits = [italianKits.pouches], branch = italianBranches.infantry,
  weapon = rifle } = {}) {
  const { jacket, trousers, helmet } = grigioverde
  const outfit = {
    'mat_2-Chest.jpg': jacket, 'mat_7-Arms.jpg': jacket, 'mat_9-Arms.jpg': jacket,
    'mat_5-Pelvis.jpg': trousers, 'mat_11-Legs.jpg': trousers, 'mat_6-Feet.jpg': 0x655747,
    'mat_4-Helmet.jpg': helmet, 'mat_8-Helmet.jpg': helmet,
    'mat_0-Hands.jpg': skinTones[face.portrait],
    'mat_10-Face.jpg': 0xffffff, 'mat_12-Eyes.jpg': 0xffffff,
  }
  return { uniform: branch.uniform, model, weapon, firearm: italianFirearms.get(weapon), outfit,
    portrait: face.portrait, equip(figure) {
      shapeM33(figure)
      soldierFace(figure, face)
      const worn = [...kits.flatMap(kit => wearAccessory(figure, kit)), murgeCollar(figure, branch.machineGunner)]
      return { removeFromParent() {
        for (const object of worn) object.removeFromParent()
      } }
    } }
}

const named = (face, kit, branch, weapon) => italianSoldier({ face: italianFaces[face], kits: [italianKits[kit]],
  branch: italianBranches[branch], weapon })

// the soldiers of Jablanica and of the mortar crew, by name; a look a game asks for that is no longer here is the
// default, the first
export const italianLooks = withDefaultLook({
  rifle: named(0, 'pouches', 'infantry', rifle),
  riflePouches: named(1, 'pouches', 'infantry', rifle),
  rifleBag: named(2, 'satchel', 'infantry', rifle),
  rifleRoll: named(3, 'blanket', 'infantry', rifle),
  mp40: named(4, 'pouches', 'infantry', mp40),
  mp40Bag: named(5, 'satchel', 'infantry', mp40),
  mg: named(6, 'pouches', 'machineGuns', mg),
  mgRoll: named(7, 'blanket', 'machineGuns', mg),
  mgPouches: named(8, 'pouches', 'machineGuns', mg),
  mgBag: named(9, 'satchel', 'machineGuns', mg),
}, 'rifle')
