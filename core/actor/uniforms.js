/**
 * Uniform types; a unit is recorded only where the art shows it or the actor portrays a historical person.
 * candidates: units that fought in Yugoslavia whose uniform and period match what the art shows.
 */
export const germanField = {
  name: 'Poljska uniforma (feldgrau)', army: 'Nemačka kopnena vojska', branch: 'Pešadija',
  candidates: '704, 714, 717, 718, 342, 41. i 237. pešadijska; 369, 373. i 392. hrvatska; 117. i 118. lovačka; 1. i 188. brdska divizija',
  note: 'Sivozelena poljska uniforma i šlem; kroj i oznake jedinice se na crtežu ne razaznaju.',
  reference: { title: 'Poljske jednobojne uniforme', href: '/pages/enciklopedija.html#poljske-jednobojne-uniforme' },
}

export const germanM36 = {
  ...germanField, name: 'Poljska uniforma M36 (feldgrau)', period: 'Oko 1936–1942, prema kroju.',
  candidates: '704, 714, 717, 718. i 342. pešadijska divizija',
  note: 'Tamna kragna, džepovi sa naborima, svetlosive pantalone, visoke čizme i šlem M35. Pruga na rukavu „oficira” je kaplarska.',
}

export const germanM40 = {
  ...germanField, name: 'Jednobojna poljska uniforma M40/M42', period: 'Oko 1940–1944, prema kroju.',
  candidates: '714. i 718. pešadijska divizija; 369. hrvatska divizija',
  note: 'Bluza i pantalone iste boje, kragna bez tamnog platna i šlem.',
}

export const germanM43 = {
  ...germanField, name: 'Poljska uniforma M43 sa kapom M43', period: 'Oko 1943–1945, prema kroju.',
  candidates: '117. i 118. lovačka divizija; 1. i 188. brdska divizija',
  note: 'Kapa M43 sa štitnikom, jednobojna bluza i niske cipele.',
}

/** The imported rifleman in feldgrau: his tall cap with a short peak is the mountain cap (owner, 2026-12-02). */
export const germanMountain = {
  ...germanField, name: 'Brdska uniforma sa brdskom kapom', branch: 'Brdske jedinice',
  candidates: '1. i 188. brdska divizija',
  note: 'Feldgrau bluza i pantalone, brdska kapa sa kratkim štitnikom, runolist na kapi i desnom rukavu.',
  reference: { title: 'Brdske uniforme', href: '/pages/enciklopedija.html#brdske-uniforme' },
}

export const germanLateInfantry = {
  ...germanField, name: 'Jednobojna poljska uniforma sa niskim cipelama', period: 'Oko 1943–1945, prema obući i kroju.',
  candidates: '117. i 118. lovačka; 1. brdska; 41. pešadijska sa 963. tvrđavskom brigadom; 373. i 392. hrvatska; 237. pešadijska divizija',
  note: 'Bluza i pantalone iste boje, kragna bez tamnog platna, niske cipele i šlem.',
}

export const germanJumpHarness = {
  ...germanField, name: 'Poljska uniforma sa padobranskim uprtačima', army: 'Nemačka vojska', branch: 'Padobranske jedinice',
  candidates: 'SS padobranski bataljon 500',
  note: 'Uprtači i štitnici za kolena, ali običan šlem sa obodom i poljska bluza umesto padobranskog šlema i skakačke bluze.',
  reference: { title: 'Padobranske uniforme', href: '/pages/enciklopedija.html#padobranske-uniforme' },
}

/** The SS rifleman's greatcoat in feldgrau with the badges of Prinz Eugen (owner, 2026-12-03). */
export const waffenSSGreatcoat = {
  name: 'Šinjel Waffen-SS (feldgrau)', army: 'Waffen-SS', unit: '7. SS dobrovoljačka brdska divizija „Prinz Eugen”',
  note: 'Feldgrau šinjel i šlem, Odal runa na desnoj kragni, SS orao na levom rukavu, SS rune i štit stranke na šlemu; oznake druge jedinice zadaje nivo.',
  reference: { title: 'Oznake jedinica', href: '../docs/OZNAKE.md#oznake-jedinica' },
}

/** The SS rifleman's greatcoat and helmet cover in the plane tree pattern, with the badges of Prinz Eugen (owner, 2026-12-03). */
export const waffenSSGreatcoatCamouflage = {
  name: 'Šinjel i navlaka šlema Waffen-SS (Platanen)', army: 'Waffen-SS', unit: '7. SS dobrovoljačka brdska divizija „Prinz Eugen”',
  note: 'Šinjel i navlaka šlema u letnjoj Platanen šari, Odal runa na desnoj i prazna oznaka vojnika na levoj kragni; oznake druge jedinice zadaje nivo.',
  reference: { title: 'Maskirne uniforme i navlake', href: '/pages/enciklopedija.html#maskirne-uniforme-i-navlake' },
}

/**
 * The SS machine gunner's tunic and trousers recoloured feldgrau (owner, 2026-12-02), with the badges of Prinz Eugen
 * (owner, 2026-12-03).
 */
export const waffenSSField = {
  name: 'Jednobojna poljska uniforma Waffen-SS (feldgrau)', army: 'Waffen-SS',
  unit: '7. SS dobrovoljačka brdska divizija „Prinz Eugen”',
  note: 'Sivozelena bluza, pantalone i šlem, Odal runa na desnoj kragni, SS orao na levom rukavu, SS rune na desnoj i štit stranke na levoj strani šlema, bez partijske trake; oznake druge jedinice zadaje nivo.',
  reference: { title: 'Oznake jedinica', href: '../docs/OZNAKE.md#oznake-jedinica' },
}

/**
 * The SS machine gunner in the Waffen-SS smock of the summer plane tree pattern over feldgrau trousers (owner,
 * 2026-12-03).
 */
export const waffenSSCamouflage = {
  name: 'Maskirna bluza i navlaka šlema Waffen-SS (Platanen) uz feldgrau pantalone', army: 'Waffen-SS',
  unit: '7. SS dobrovoljačka brdska divizija „Prinz Eugen”',
  note: 'Bluza i navlaka šlema u letnjoj Platanen šari, feldgrau pantalone, kragna bluze sa Odal runom na desnoj strani preko maskirne bluze, bez partijske trake; oznake druge jedinice zadaje nivo.',
  reference: { title: 'Maskirne uniforme i navlake', href: '/pages/enciklopedija.html#maskirne-uniforme-i-navlake' },
}

/** The white winter cover of the Waffen-SS over the whole uniform and helmet, for levels with snow (owner, 2026-12-03). */
export const waffenSSSnow = {
  name: 'Bela zimska navlaka Waffen-SS', army: 'Waffen-SS', unit: '7. SS dobrovoljačka brdska divizija „Prinz Eugen”',
  note: 'Bela navlaka preko cele uniforme i šlema, bez oznaka, samo za nivo sa snegom; Prinz Eugen kod Bosanskog Grahova u martu 1943.',
  reference: { title: 'Zimske uniforme i šinjeli', href: '/pages/enciklopedija.html#zimske-uniforme-i-sinjeli' },
}

/** The SS officer's greatcoat in feldgrau wool with the badges of Prinz Eugen (owner, 2026-12-03). */
export const waffenSSOfficerGreatcoat = {
  name: 'Oficirski šinjel Waffen-SS (feldgrau)', army: 'Waffen-SS', unit: '7. SS dobrovoljačka brdska divizija „Prinz Eugen”',
  note: 'Feldgrau vuneni šinjel kroja kožnog mantila i kapa sa štitnikom, Odal runa na desnoj i oznaka SS-Untersturmführera na levoj kragni, SS orao na levom rukavu, bez partijske trake; kožni mantil oficiri su kupovali sami. Oznake druge jedinice zadaje nivo.',
  reference: { title: 'Oznake jedinica', href: '../docs/OZNAKE.md#oznake-jedinica' },
}

/** The SS officer's black leather coat with the party's armband, as his model was made. */
export const blackSS = {
  name: 'Crni kožni mantil sa partijskom trakom', army: 'SS',
  note: 'Crni kožni mantil, kakav su SS oficiri kupovali sami, crvena partijska traka i kapa sa orlom. Traka ne pripada borbenoj odeći, a oznake jedinice se ne vide.',
  reference: { title: 'Mapa uniformi i oznaka', href: '../docs/ART.md#mapa-uniformi' },
}

export const civilianSuit = {
  name: 'Civilno odelo', candidates: 'Policija bezbednosti i SD u Srbiji', note: 'Tamno civilno odelo; služba i jedinica se po odeći ne vide.',
}

export const partisanMixed = {
  name: 'Mešovita vojna i civilna odeća', army: 'Partizani',
  reference: { title: 'Partizanska odeća — reference', href: '../docs/references/ww2-yu/partizanske-uniforme/README.md' },
}

export const chetnikMixed = {
  name: 'Mešovita vojna i civilna odeća, šubara', army: 'Četnici',
  reference: { title: 'Četnička odeća — reference', href: '../docs/references/ww2-yu/cetnicke-uniforme/README.md' },
}

export const chetnikField = {
  name: 'Poljska uniforma bivše Jugoslovenske vojske, šajkača s kokardom', army: 'Četnici',
  reference: chetnikMixed.reference,
}

export const italianField = {
  name: 'Sivozelena poljska uniforma', army: 'Italijanska vojska', branch: 'Pešadija',
}

export const kocaUniform = {
  ...partisanMixed, unit: '1. proleterska divizija', period: 'Neretva i Sutjeska, 1943.',
  note: 'Pripadnost Koče Popovića, prema kome je napravljen lik; odeća je umetnička rekonstrukcija.',
  reference: { title: 'Dokumenti štaba 1. proleterske divizije, maj 1943.', href: 'https://znaci.org/zb/4_4_13_1.pdf' },
}

export const savaUniform = {
  ...partisanMixed,
  unit: '5. proleterska crnogorska brigada (Neretva); 3. udarna divizija (Sutjeska)',
  period: 'Februar–jun 1943.',
  note: 'Jedinice kojima je komandovao Sava Kovačević, prema kome je napravljen lik; odeća je rekonstrukcija.',
  reference: { title: 'Sava Kovačević — biografija', href: 'https://narodniheroji.me/index.php/heroji?id=1:kovacevic-sava&view=hero' },
}

export const murgeInfantry = {
  ...italianField, unit: '259. i 260. pešadijski puk, 154. pešadijska divizija „Murge”',
  period: 'Hercegovina, februar 1943.',
  note: 'Crno–crveno–crne pukovske oznake Murge. Posadu kasarne u Jablanici činili su delovi 1. bataljona 259. puka.',
  reference: { title: 'Jablanica — izvori i pukovske oznake', href: '../scenes/jablanica/README.md#jablanica-prozor-drežnica-i-rama-februar-1943' },
}

export const murgeMachineGunner = {
  ...italianField, unit: '154. mitraljeski bataljon, 154. pešadijska divizija „Murge”',
  period: 'Hercegovina, februar 1943.', branch: 'Mitraljeske jedinice',
  note: 'Crveno-bele oznake samostalnog mitraljeskog bataljona; pripadnost određuju oznake, a ne trenutno oružje.',
  reference: murgeInfantry.reference,
}
