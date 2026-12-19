import { germanField, germanMountain, waffenSSCamouflage, waffenSSField, waffenSSSnow } from '/core/actor/soldiers/uniforms.js'
import * as gunnerModule from '/core3d/actor/derived/ww2/GermanMachineGunner.js'
import * as riflemanModule from '/core3d/actor/derived/ww2/GermanSoldier.js'
import * as lowpolyModule from '/core3d/actor/derived/ww2/GermanLowpoly.js'
import * as agentModule from '/core3d/actor/derived/ww2/NaziAgent.js'
import * as officerModule from '/core3d/actor/derived/ww2/NaziOfficer.js'
import * as ssRiflemanModule from '/core3d/actor/derived/ww2/SSSoldier.js'
import { jaegerTroops, mountainTroops } from '/core3d/actor/derived/ww2/heerUnits.js'
import { dressSSGunnerCamouflageOf, dressSSGunnerOf, dressSSGunnerSnowOf, gunnerFaces } from '/core3d/actor/derived/ww2/ssGunnerLook.js'
import { ssRiflemanFaces } from '/core3d/actor/derived/ww2/ssRiflemanLook.js'
import { prinzEugen } from '/core3d/actor/derived/ww2/ssUnits.js'
import wearPartyArmband from '/core3d/actor/derived/ww2/partyArmband.js'
import { faceOption } from './faceOption.js'

/**
 * The Germans of the look book. A look of theirs is a figure, `model` with its `weapon`, dressed by `dressOf` the values
 * of the choices of its character's `options`.
 */

/** The figure and gun of a character's `description`, which its looks dress. */
const figureOf = ({ model, twoHandedWeapon, rightHandWeapon, firearm }) =>
  ({ model, weapon: { model: twoHandedWeapon ?? rightHandWeapon, firearm } })
/** A look `{ id, name, uniform, dressOf }` on the figure of `description`. */
const on = description => look => ({ ...figureOf(description), ...look })

/**
 * The units a German rifleman's badges can be of, as a level has him (owner, 2026-12-03): the mountain troops, as in the
 * games, or the standard badges of the army, of no unit.
 */
const heerUnits = { id: 'unit', name: 'Oznake', choices: [
  { id: 'brdske-jedinice', name: 'Brdske jedinice', value: mountainTroops },
  { id: 'kopnena-vojska', name: 'Kopnena vojska', uniform: { branch: undefined, candidates: undefined } },
] }

/** The German rifleman's faces: his stern one, as in the games, or the same with short dark hair (owner, 2026-12-03). */
const riflemanFaces = faceOption([
  { id: 'sa-kosom', name: 'Sa kosom', value: riflemanModule.riflemanFaces.hair },
  { id: 'novo', name: 'Novo', value: riflemanModule.riflemanFaces.stern },
])

/** The mountain rifleman in a smock of the army's splinter pattern over his feldgrau trousers (owner, 2026-12-03). */
const germanMountainSplinter = { ...germanMountain, name: 'Maskirna bluza kopnene vojske (Splittertarn) uz brdsku uniformu',
  note: 'Bluza u šari Splittertarn preko feldgrau pantalona, brdska kapa; bluza je bez oznaka.',
  reference: { title: 'Maskirne uniforme i navlake', href: '/pages/uniforme.html#maskirne-uniforme-i-navlake' } }
/** The rifleman in the army's tropical drill, as the 92nd Grenadier Regiment in Yugoslavia (owner, 2026-12-03). */
const germanTropical = { ...germanField, name: 'Tropska uniforma kopnene vojske', branch: 'Motorizovana pešadija',
  candidates: '92. grenadirski puk (motorizovan)',
  note: 'Svetla maslinasto-kaki pamučna uniforma i kapa; orao i trake na kragni svetlo plavosivi na rđastosmeđoj podlozi.',
  reference: { title: 'Uniforme pojedinih jedinica', href: '/pages/uniforme.html#uniforme-pojedinih-jedinica' } }

const germanRifleman = {
  uniform: germanMountain,
  looks: [
    // his own dress, as in the games: his cloth in feldgrau, drawn as pixel art, with the mountain cap (owner, 2026-12-02)
    { id: 'feldgrau', name: 'Feldgrau', uniform: germanMountain, dressOf: riflemanModule.dressRiflemanOf },
    // his tunic as a smock in the army's splinter pattern (owner, 2026-12-03)
    { id: 'maskirna', name: 'Maskirna', uniform: germanMountainSplinter, dressOf: riflemanModule.dressRiflemanSplinterOf },
    // the army's light tropical drill, as the 92nd Grenadier Regiment in Yugoslavia (owner, 2026-12-03)
    { id: 'tropska', name: 'Tropska', uniform: germanTropical, dressOf: riflemanModule.dressRiflemanTropicalOf },
  ].map(on(riflemanModule.description)),
  options: [heerUnits, riflemanFaces],
}

const jaegerGefreiter = { ...germanField, name: 'Lovačka uniforma · Gefreiter', branch: 'Lovačka pešadija',
  candidates: '118. lovačka divizija (izabrana rekonstrukcija)',
  note: 'Leva nadlaktica: ševron Gefreitera. Desna: ovalna oznaka tri hrastova lista, zajednička lovačkim jedinicama. Izabrani prikaz 118. divizije je rekonstrukcija; oznaka sama ne određuje diviziju.' }
/**
 * The units the Jäger's badges can be of, as a level has him (owner, 2026-12-03): the light infantry, as his uniform has
 * him, the mountain troops, or the standard badges of the army, of no unit; on the sleeve of his feldgrau tunic.
 */
const jaegerUnits = { id: 'unit', name: 'Oznake', choices: [
  { id: 'lovacke-jedinice', name: 'Lovačke jedinice', value: jaegerTroops },
  { id: 'brdske-jedinice', name: 'Brdske jedinice', value: mountainTroops,
    uniform: { branch: germanMountain.branch, candidates: germanMountain.candidates } },
  { id: 'kopnena-vojska', name: 'Kopnena vojska', uniform: { branch: undefined, candidates: undefined } },
] }
/** The Jäger in a smock of the army's splinter pattern over his feldgrau trousers (owner, 2026-12-03). */
const jaegerSplinter = { ...jaegerGefreiter, name: 'Maskirna bluza kopnene vojske (Splittertarn) uz feldgrau pantalone',
  note: 'Bluza u šari Splittertarn preko feldgrau pantalona; ševron i lovačka oznaka su na bluzi ispod nje.',
  reference: { title: 'Maskirne uniforme i navlake', href: '/pages/uniforme.html#maskirne-uniforme-i-navlake' } }
const jaegerSnow = { ...jaegerGefreiter, name: 'Bela zimska navlaka kopnene vojske',
  note: 'Bela navlaka preko bluze i pantalona, bez oznaka, samo za nivo sa snegom; šlem ostaje feldgrau.',
  reference: { title: 'Zimske uniforme i šinjeli', href: '/pages/uniforme.html#zimske-uniforme-i-sinjeli' } }

const germanLowpoly = {
  uniform: jaegerGefreiter,
  looks: [
    // his pixel art cloth in the Wehrmacht's standard feldgrau, RAL 6006, the first he is seen in (owner, 2026-12-03)
    { id: 'feldgrau', name: 'Feldgrau', uniform: jaegerGefreiter, dressOf: ({ face, ...choices }) =>
      lowpolyModule.dressOf({ ...choices, face: face?.feldgrau }) },
    { id: 'maskirna', name: 'Maskirna', uniform: jaegerSplinter,
      dressOf: ({ face }) => face?.splinterDress ?? lowpolyModule.splinterDress },
    { id: 'zimska', name: 'Zimska', uniform: jaegerSnow,
      dressOf: ({ face }) => face?.snowDress ?? lowpolyModule.snowDress },
  ].map(on(lowpolyModule.description)),
  options: [jaegerUnits, faceOption([
    { id: 'prvobitno', name: 'Prvobitno' },
    { id: 'mladji', name: 'Mlađi', value: { feldgrau: lowpolyModule.youngFaces.feldgrau,
      splinterDress: lowpolyModule.youngSplinterDress, snowDress: lowpolyModule.youngSnowDress } },
    ...lowpolyModule.catalogueFaces,
  ])],
}

/**
 * The units an SS soldier's badges can be of, as a level has him (owner, 2026-12-03): Prinz Eugen, as in the games, or
 * the standard badges of the Waffen-SS, of no unit.
 */
const ssUnits = { id: 'unit', name: 'Oznake', choices: [
  { id: 'prinz-eugen', name: 'Prinz Eugen', value: prinzEugen },
  { id: 'standardne-ss', name: 'Standardne SS', uniform: { unit: undefined } },
] }

/** The SS machine gunner: his own dress, as in the games, feldgrau with the badges of Prinz Eugen (owner, 2026-12-03). */
const ssGunner = {
  uniform: waffenSSField,
  looks: [
    { id: 'feldgrau', name: 'Feldgrau', uniform: waffenSSField, dressOf: dressSSGunnerOf },
    { id: 'maskirna', name: 'Maskirna', uniform: waffenSSCamouflage, dressOf: dressSSGunnerCamouflageOf },
    { id: 'zimska', name: 'Zimska', uniform: waffenSSSnow, dressOf: dressSSGunnerSnowOf },
  ].map(on(gunnerModule.description)),
  // his existing two faces and the younger third face; the game's default remains unchanged
  options: [ssUnits, faceOption([
    { id: 'novo', name: 'Novo' },
    { id: 'prvobitno', name: 'Prvobitno', value: gunnerFaces.first },
    { id: 'mladji', name: 'Mlađi', value: gunnerFaces.young },
  ])],
}

const ssRifleman = {
  uniform: ssRiflemanModule.description.uniform,
  // his own looks, the first his default in the games too
  looks: ssRiflemanModule.looks.map(on(ssRiflemanModule.description)),
  options: [ssUnits, faceOption([
    { id: 'prvobitno', name: 'Prvobitno' },
    { id: 'obrijan', name: 'Obrijan', value: ssRiflemanFaces.cleanShaven },
    { id: 'stariji', name: 'Stariji', value: ssRiflemanFaces.mature },
    { id: 'mladji', name: 'Mlađi', value: ssRiflemanFaces.young },
  ])],
}

const ssOfficer = {
  uniform: officerModule.description.uniform,
  // his own looks, the first his default in the games too
  looks: officerModule.looks.map(on(officerModule.description)),
  options: [{ ...ssUnits, choices: [
    { id: 'prema-uniformi', name: 'Prema uniformi' },
    ssUnits.choices[0],
    { ...ssUnits.choices[1], value: { insignia: {} } },
  ] }, faceOption([
    { id: 'prema-uniformi', name: 'Prema uniformi' },
    { id: 'prvobitno', name: 'Prvobitno', value: {} },
    { id: 'brkovi', name: 'Brkovi', value: { 'mat_16-2d135560.jpg': 'nazi-officer/faces/dark-hair-moustache.webp' } },
  ])],
}

// a civilian suit names no army; the agent stays with the Germans by his role
const agent = {
  uniform: agentModule.description.uniform,
  looks: [on(agentModule.description)({ id: 'odelo', name: 'Odelo', uniform: agentModule.description.uniform,
    dressOf: () => wearPartyArmband })],
  options: [],
}

export default { germanRifleman, germanLowpoly, ssGunner, ssRifleman, ssOfficer, agent }
