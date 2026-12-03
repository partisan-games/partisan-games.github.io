import armedWith, { playing, withGrenades } from '/core3d/actor/characters/armedWith.js'
import { mg42, mp40, rifle } from '/core3d/actor/weaponModels.js'
import { description as resistance } from './ResistanceFighter.js'
import { models as capModels, wearPartisanCap } from './PartisanCap.js'
import { beltGrenades } from './BeltGrenade.js'
import { models as holsterModels, wearHolster } from './PistolHolster.js'
import { packOn } from './CapturedPack.js'
import { accessory, wearAccessory } from '/core3d/actor/characters/accessories.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'

/**
 * How high the hips of the men's rig stand, for which the shared motions were made, in its own units, as those of
 * `resistance-fighter/model.fbx`; a woman's lower hips move by the motions in proportion, or she would float above the
 * ground.
 */
const motionHips = 140.67

/**
 * Women of the Partisans, on models of women rigged in Mixamo (owner, 2026-12-01). Each wears the clothes of the
 * photograph of the women of the Fourth Proletarian Brigade, summer 1942: men's shirts, a waistcoat or a jacket over
 * them and dark trousers, in the colours of `docs/references/ww2-yu/partizanke`. The clothes are the model's own,
 * recoloured on its texture; a look names, for each recoloured material, its texture; `shape` adds to its model. She
 * is dressed in her first look, as a game shows her, the catalogue's default.
 */
const woman = (folder, looks, shape = {}) => {
  const model = { ...resistance.model, file: `${folder}/model.fbx`, size: 1.68, motionHips, ...shape }
  const outfits = Object.fromEntries(Object.entries(looks).map(([id, { name, materials }]) => [id, {
    name, outfit: Object.fromEntries(Object.entries(materials).map(([material, file]) => [material, `${folder}/${file}`])),
  }]))
  const [first] = Object.values(outfits)
  const description = { ...resistance, model, twoHandedWeapon: rifle, dress: mesh => dressFighter(mesh, first.outfit) }
  return { models: [model, rifle], description, looks: outfits }
}

/** `figure` playing `clips`, clips by the states they play in, instead of its own. */
const playingAs = (figure, clips) => {
  const description = playing(figure.description, clips)
  return { ...figure, models: figure.models.map(each => each === figure.description.model ? description.model : each),
    description }
}

// the turns of a gun in the hands are set in degrees, as the catalogue shows them
const degree = Math.PI / 180

/**
 * `figure` holding each gun of `shifts`, pairs of a gun of `weaponModels` and its shift, moved in her hands so, as
 * `TwoHandedGrip.shift` takes it, as the owner set it in the catalogue (owner, 2026-12-02): her own gun, and those the
 * catalogue gives her (`heldGuns`).
 */
const holding = (figure, shifts) => {
  const heldGuns = shifts.map(([gun, shift]) => ({ ...gun, hold: { ...gun.hold, shift } }))
  const held = gun => heldGuns.find(({ file }) => file === gun.file) ?? gun
  return { ...figure, models: figure.models.map(held),
    description: { ...figure.description, twoHandedWeapon: held(figure.description.twoHandedWeapon), heldGuns } }
}

/** `figure` carrying `gun` of `weaponModels`, as she holds it, standing, moving and firing as it is carried (`armedWith`). */
const carrying = (figure, gun) => {
  const held = figure.description.heldGuns?.find(({ file }) => file === gun.file) ?? gun
  const description = armedWith(figure.description, held)
  return { ...figure, models: [...figure.models.map(each => each === figure.description.model ? description.model : each), held],
    description }
}

/** `figure` dressed as it is, and then also wearing `worn`, an accessory, among its `accessories`. */
const wearing = (figure, worn) => ({
  ...figure, models: [...figure.models, ...worn.models], accessories: [...figure.accessories ?? [], worn],
  description: { ...figure.description, dress(mesh) {
    figure.description.dress?.(mesh)
    wearAccessory(mesh, worn)
  } },
})

/**
 * `figure` in Koča's partisan cap, set on her hair by `seat`, as `wearPartisanCap` takes it, which the catalogue starts
 * its tuning from (owner, 2026-12-02).
 */
const capped = (figure, seat = {}) => ({
  ...wearing(figure, accessory('kapa', 'Kapa', capModels, mesh => wearPartisanCap(mesh, seat))), capSeat: seat })

/**
 * `figure` with `grenades` on her belt, as `beltGrenades` takes them, each woman's set apart from the others' (owner,
 * 2026-12-02), which she throws as the first of them is thrown.
 */
const armed = (figure, grenades) => {
  const hung = beltGrenades(grenades).reduce(wearing, figure)
  const description = withGrenades(hung.description, grenades[0][0])
  return { ...hung, models: hung.models.map(each => each === hung.description.model ? description.model : each), description,
    grenades }
}

/** `figure` with the SS gunner's pack on her back, moved on it by `seat`, as `tunePack` takes it (owner, 2026-12-02). */
const packed = (figure, seat = {}) => ({
  ...wearing(figure, packOn(seat)), packSeat: seat })

// the materials whose textures carry the clothes
const rebecca = '24_Char-REBECCA-L01-LOD1_0.1_16_16'
const jacket = 'Material__02'
const shirt = 'mat_0-20110809035541656244.jpg'
const blouse = 'body_dif'
const suit = 'Model001_Material009__Alyssa_Ashcroft_2.png'
const suitShoes = 'Model001_Material011__Alyssa_Ashcroft.png'
// her chest under her jacket, on the picture of her face, where her shirt is painted on her shoes' texture
const suitChest = 'Model001_Material005__Alyssa_Ashcroft.png'
// the top between her lapels, on the picture of her suit, where her shirt is painted
const suitTop = 'Model001_Material010__Alyssa_Ashcroft_2.png'
// her face and hair, as the face of the partisan woman she is drawn after, the same in each of her looks
const suitHead = ['Model001_Material007__Alyssa_Ashcroft.png', 'Model001_Material016__Alyssa_Ashcroft.png',
  'Model001_Material003__Alyssa_Ashcroft.png']

/** A shirt and wide trousers; the SS gunner's pack on her back (owner, 2026-12-02). */
export const milka = packed(capped(armed(holding(woman('woman-rebecca', {
  'braon-pantalone': { name: 'Braon pantalone i maslinasta košulja', materials: { [rebecca]: 'braon-pantalone-0.jpg' } },
}), [
  [rifle, { along: .015, up: .012, aside: .026, pitch: -5 * degree, yaw: -15 * degree }],
]), [
  ['spoon', { around: -1.265, above: -.045 }],
]), { shift: { forward: .014 }, tuckHair: true }))

/** Her hair in plaits: a man's jacket and trousers. */
export const danica = capped(armed(holding(woman('woman-jacket', {
  'braon-pantalone': { name: 'Braon pantalone i maslinasti sako', materials: { [jacket]: 'braon-pantalone-2.jpg' } },
  'maslinasti-sako': { name: 'Maslinasti sako i tamne pantalone', materials: { [jacket]: 'maslinasti-sako-2.jpg' } },
}), [
  [rifle, { along: -.035, aside: .01, yaw: -4 * degree }],
]), [
  // on her belt, which is lower than her waist
  ['spoon', { around: 1.4, above: -.07 }],
  ['spoon', { around: -1.6, above: -.07 }],
]), { fit: .88, sink: .2, back: -.08, shift: { size: .89, up: -.03, forward: .012 }, tuckHair: true })

/**
 * Her hair let down: a man's shirt with long sleeves and trousers; Koča's partisan cap, two spoon grenades on her belt
 * on her left, away from the gun in her right hand; an MG 42 of her own; the SS gunner's pack on her back (owner,
 * 2026-12-02).
 */
export const jela = packed(capped(armed(carrying(holding(woman('woman-shirt', {
  vojnicka: { name: 'Vojnička košulja i braon pantalone', materials: { [shirt]: 'vojnicka-0.jpg' } },
}), [
  [rifle, { along: -.015, aside: .004, yaw: -10 * degree, roll: 7 * degree }],
  [mp40, { along: .195, up: .032, aside: -.012, yaw: -11 * degree }],
  // her body shaken half as often as the gun's own burst (owner, 2026-12-02)
  [{ ...mg42, clips: { ...mg42.clips, attack: 'Machine Gun Slow Burst' } }, { up: .01, pitch: 4 * degree, yaw: -9 * degree }],
]), mg42), [
  ['spoon', { around: 1.15, above: .01 }],
  ['spoon', { around: 1.5, above: .01 }],
]), { shift: { size: .97, up: -.006, forward: .004 }, tuckHair: true }))

/**
 * Short-haired: a blouse with short sleeves and trousers; her bare forearms turn with her hands, as her wrist, which
 * turns half round on her rifle, looked thin as a thread; the SS gunner's pack on her back (owner, 2026-12-02).
 */
export const zora = packed(capped(holding(woman('woman-blouse', {
  vojnicka: { name: 'Vojnička bluza i braon pantalone', materials: { [blouse]: 'vojnicka-0.jpg' } },
}, { forearmTwist: .5 }), [
  [rifle, { along: -.035, up: -.008, pitch: 1 * degree }],
  [mp40, { along: .16, up: .036, pitch: 4 * degree, yaw: -15 * degree }],
]), {
  look: 'osnovna', fit: .97, sink: .33, back: -.1, shift: { size: .94, up: -.009, forward: -.014 }, tuckHair: true,
}))

/**
 * Short-haired: a double-breasted jacket with pockets over a white linen shirt, breeches over white wool stockings, and
 * Koča's pistol holster at her right front, as the partisan woman on the right of `uniforme5.jpg` among the pictures
 * of partisan uniforms in docs/references; an MP40 of her own (owner, 2026-12-02).
 */
/**
 * The textures of Mira's look `id`: her jacket with the pockets and buttons drawn after her picture, on the texture the
 * script makes (`-4-art.webp` over `-4.jpg`), and her shoes, shirt and stockings as the script makes them.
 */
const suitLook = id => ({ [suit]: `${id}-4-art.webp`, [suitTop]: `${id}-4-art.webp`, [suitShoes]: `${id}-2.jpg`,
  [suitChest]: `${id}-2.jpg`, ...Object.fromEntries(suitHead.map(material => [material, 'mira-head.webp'])) })

export const mira = capped(wearing(carrying(holding(playingAs(woman('woman-suit', {
  'braon-pantalone': { name: 'Braon pantalone i maslinasti sako', materials: suitLook('braon-pantalone') },
  'teget-pantalone': { name: 'Teget pantalone i maslinasti sako', materials: suitLook('teget-pantalone') },
}), {
  idle: 'Woman Idle',
  // hit as she holds her gun, as 'Hit Reaction' looked bad and unnatural with her MP40 (owner, 2026-12-02)
  hit: 'Rifle Hit Flinch',
}), [
  [rifle, { along: -.03, up: -.006, aside: .022, pitch: 3 * degree, yaw: -8 * degree }],
  // she fires it as she stands with it, a burst shaken by its recoil (owner, 2026-12-02)
  [{ ...mp40, clips: { attack: 'Woman Idle Burst' } }, { along: .145, up: .03, aside: .008, pitch: 4 * degree, yaw: -14 * degree }],
]), mp40), accessory('futrola', 'Futrola', holsterModels, mesh => wearHolster(mesh, { around: -.7 }))), {
  look: 'sutjeska', fit: 1.05, back: 0, shift: { size: .93, up: -.018, forward: .002 }, tuckHair: true,
})

/**
 * The women among the fighters of every level in which the Partisans fight, a fifth to a quarter of them (owner,
 * 2026-12-02), each as a game shows her.
 */
export const partisanWomen = [milka, danica, jela, zora, mira]

/** What a game loads besides the models of `women`'s descriptions: what they wear. */
export const wornModels = women => [...new Set(women.flatMap(({ accessories = [] }) => accessories.flatMap(({ models }) => models)))]
