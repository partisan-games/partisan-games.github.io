import { mg42, mp40, rifle } from '/core3d/actor/weaponModels.js'
import { holster } from './accessoryPackages.js'
import { armed, capped, carrying, degree, figure, holding, packed, playingAs, wearing } from './partisanFigure.js'
import { accessoryInGame } from '/core3d/actor/characters/accessories.js'

/**
 * Women of the Partisans, on models of women rigged in Mixamo (owner, 2026-12-01). Each wears the clothes of the
 * photograph of the women of the Fourth Proletarian Brigade, summer 1942: men's shirts, a waistcoat or a jacket over
 * them and dark trousers, in the colours of `docs/references/ww2-yu/partizanke`.
 */
const woman = (folder, looks, shape) => figure(folder, 1.68, looks, shape)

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

/** A shirt and wide trousers, with her partisan cap and a grenade on her belt. */
export const milkaWithGrenade = (kind, place) => capped(armed(holding(woman('woman-rebecca', {
  'braon-pantalone': { name: 'Braon pantalone i maslinasta košulja', materials: { [rebecca]: 'braon-pantalone-0.webp' } },
  // her own colours, which every look of hers draws in another picture, and a roughness picture her file names but
  // gives to no material, not loaded
}, { catalogId: 'partizanka-milka-3d', missingPictures: ['Char_REBECCA_L01_LOD1_D.webp', 'ROUGHNESS.webp'] }), [
  [rifle, { along: .015, up: .012, aside: .026, pitch: -5 * degree, yaw: -15 * degree }],
]), [
  [kind, place],
]), { shift: { forward: .014 } })

export const milkaRiflewoman = milkaWithGrenade('spoon', { around: -1.265, above: -.045 })

/** The same riflewoman with the SS gunner's pack on her back (owner, 2026-12-02). */
export const milka = packed(milkaRiflewoman)

/** Her hair in plaits: a man's jacket and trousers. */
export const danica = capped(armed(holding(woman('woman-jacket', {
  'braon-pantalone': { name: 'Braon pantalone i maslinasti sako', materials: { [jacket]: 'braon-pantalone-2.webp' } },
  // her own jacket, which her look draws in another picture, not loaded
}, { missingPictures: ['zoey_color_cob.webp'] }), [
  [rifle, { along: -.035, aside: .01, yaw: -4 * degree }],
]), [
  // on her belt, which is lower than her waist
  ['spoon', { around: 1.4, above: -.07 }],
  ['spoon', { around: -1.6, above: -.07 }],
]), { fit: .88, sink: .2, back: -.08, shift: { size: .89, up: -.03, forward: .016 } })

/**
 * Her hair let down: a man's shirt with long sleeves and trousers; Koča's partisan cap, two spoon grenades on her belt
 * on her left, away from the gun in her right hand; an MG 42 of her own; the SS gunner's pack on her back (owner,
 * 2026-12-02).
 */
export const jela = packed(capped(armed(carrying(holding(woman('woman-shirt', {
  vojnicka: { name: 'Vojnička košulja i braon pantalone', materials: { [shirt]: 'vojnicka-0.webp' } },
}), [
  [rifle, { along: -.015, aside: .004, yaw: -10 * degree, roll: 7 * degree }],
  [mp40, { along: .195, up: .032, aside: -.012, yaw: -11 * degree }],
  // her body shaken half as often as the gun's own burst (owner, 2026-12-02)
  [{ ...mg42, clips: { ...mg42.clips, attack: 'Machine Gun Slow Burst' } }, { up: .01, pitch: 4 * degree, yaw: -9 * degree }],
]), mg42), [
  ['spoon', { around: 1.15, above: .01 }],
  ['spoon', { around: 1.5, above: .01 }],
]), { shift: { size: .97, up: -.006, forward: .004 } }))

/**
 * Short-haired: a blouse with short sleeves and trousers; her bare forearms turn with her hands, as her wrist, which
 * turns half round on her rifle, looked thin as a thread; the SS gunner's pack on her back (owner, 2026-12-02).
 */
export const zora = packed(capped(holding(woman('woman-blouse', {
  vojnicka: { name: 'Vojnička bluza i braon pantalone', materials: { [blouse]: 'vojnicka-0.webp' } },
}, { forearmTwist: .5 }), [
  [rifle, { along: -.035, up: -.008, pitch: 1 * degree }],
  [mp40, { along: .16, up: .036, pitch: 4 * degree, yaw: -15 * degree }],
]), {
  look: 'osnovna', fit: .97, sink: .33, back: -.1, shift: { size: .94, up: -.009, forward: -.014 },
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
const suitLook = id => ({ [suit]: `${id}-4-art.webp`, [suitTop]: `${id}-4-art.webp`, [suitShoes]: 'shirt-stockings-shoes.webp',
  [suitChest]: 'shirt-stockings-shoes.webp', ...Object.fromEntries(suitHead.map(material => [material, 'mira-head.webp'])) })

export const mira = capped(wearing(carrying(holding(playingAs(woman('woman-suit', {
  'teget-pantalone': { name: 'Teget pantalone i maslinasti sako', materials: suitLook('teget-pantalone') },
  'braon-sako': { name: 'Braon sako i tamnosive pantalone', materials: suitLook('braon-sako') },
  // her own suit, which every look of hers draws in another picture, not loaded
}, { missingPictures: ['Alyssa_Ashcroft_2.webp'] }), {
  idle: 'Woman Idle',
  // hit as she holds her gun, as 'Hit Reaction' looked bad and unnatural with her MP40 (owner, 2026-12-02)
  hit: 'Rifle Hit Flinch',
}), [
  [rifle, { along: -.03, up: -.006, aside: .022, pitch: 3 * degree, yaw: -8 * degree }],
  // she fires it as she stands with it, a burst shaken by its recoil (owner, 2026-12-02)
  [{ ...mp40, clips: { attack: 'Woman Idle Burst' } }, { along: .145, up: .03, aside: .008, pitch: 4 * degree, yaw: -14 * degree }],
]), mp40), holster), {
  look: 'sutjeska', fit: 1.05, back: 0, shift: { size: .93, up: -.018, forward: .002 },
})

/**
 * The women among the fighters of every level in which the Partisans fight, a fifth to a quarter of them (owner,
 * 2026-12-02), each as a game shows her.
 */
export const partisanWomen = [milka, danica, jela, zora, mira]

/** What a game loads besides the models of `women`'s descriptions: what they wear. */
export const wornModels = women => [...new Set(women.flatMap(({ accessories = [] }) =>
  accessories.filter(accessoryInGame).flatMap(({ models }) => models)))]
