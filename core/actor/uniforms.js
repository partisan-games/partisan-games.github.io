/**
 * Uniform types; a unit is recorded only where the art shows it or the actor portrays a historical person.
 * candidates: units that fought in Yugoslavia whose uniform and period match what the art shows.
 */
export const germanField = {
  name: 'Poljska uniforma (feldgrau)', army: 'Nemačka kopnena vojska', branch: 'Pešadija',
  candidates: '704, 714, 717, 718, 342, 41. i 237. pešadijska; 369, 373. i 392. hrvatska; 117. i 118. lovačka; 1. i 188. brdska divizija',
  note: 'Sivozelena poljska uniforma i šlem; kroj i oznake jedinice se na crtežu ne razaznaju.',
  reference: { title: 'Poljske jednobojne uniforme', href: '../docs/UNIFORME.md#poljske-jednobojne-uniforme' },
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
  note: 'Feldgrau bluza i pantalone, brdska kapa sa kratkim štitnikom; runolist se na ovoj veličini ne vidi.',
  reference: { title: 'Brdske uniforme', href: '../docs/UNIFORME.md#brdske-uniforme' },
}

export const germanLateInfantry = {
  ...germanField, name: 'Jednobojna poljska uniforma sa niskim cipelama', period: 'Oko 1943–1945, prema obući i kroju.',
  candidates: '117. i 118. lovačka; 1. brdska; 41. pešadijska sa 963. tvrđavskom brigadom; 373. i 392. hrvatska; 237. pešadijska divizija',
  note: 'Bluza i pantalone iste boje, kragna bez tamnog platna, niske cipele i šlem.',
}

/** The imported rifleman's original cloth; its feldgrau pixel repaint wears germanMountain. */
export const germanBlueGrey = {
  name: 'Plavosiva poljska uniforma', army: 'Luftwaffe', candidates: 'Osoblje aerodroma Rajlovac',
  note: 'Plavosiva bluza sa četiri džepa; boja odgovara Luftwaffe-u, a orao i oznake roda se ne vide.',
  reference: germanField.reference,
}

export const germanJumpHarness = {
  ...germanField, name: 'Poljska uniforma sa padobranskim uprtačima', army: 'Nemačka vojska', branch: 'Padobranske jedinice',
  candidates: 'SS padobranski bataljon 500',
  note: 'Uprtači i štitnici za kolena, ali običan šlem sa obodom i poljska bluza umesto padobranskog šlema i skakačke bluze.',
  reference: { title: 'Padobranske uniforme', href: '../docs/UNIFORME.md#padobranske-uniforme' },
}

export const germanArmbandField = {
  name: 'Poljska uniforma sa partijskom trakom', army: 'Nemačka vojska',
  note: 'Sivozelena bluza, crvena partijska traka na rukavu, kaplarska pruga i šlem sa orlom Wehrmachta i trobojkom. SS oznake se ne vide, a traka ne pripada borbenoj uniformi.',
  reference: germanField.reference,
}

/** The SS machine gunner's tunic and trousers recoloured feldgrau (owner, 2026-12-02), his black SS collar patches kept. */
export const waffenSSField = {
  name: 'Jednobojna poljska uniforma Waffen-SS (feldgrau)', army: 'Waffen-SS',
  candidates: '7. SS dobrovoljačka brdska divizija „Prinz Eugen”',
  note: 'Sivozelena bluza, pantalone i šlem, sa crnim SS oznakama na kragni i bez partijske trake.',
  reference: germanField.reference,
}

export const blackSS = {
  name: 'Crna uniforma sa partijskom trakom', army: 'SS',
  note: 'Crna bluza, crvena partijska traka i kapa sa orlom; liči na crnu paradnu SS uniformu, ne na borbenu odeću. Oznake jedinice se ne vide.',
  reference: { title: 'Mapa uniformi i oznaka', href: '../docs/UNIFORME.md' },
}

export const blackStriped = {
  ...blackSS, name: 'Crna uniforma sa trakom i crvenim štraftom',
  note: 'Crna bluza sa partijskom trakom i odlikovanjima, a na pantalonama crveni generalski štraft: izmišljena kombinacija, bez istorijskog uzora.',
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
  reference: { title: 'Jablanica — izvori i pukovske oznake', href: '../docs/ISTORIJA.md' },
}

export const murgeMachineGunner = {
  ...italianField, unit: '154. mitraljeski bataljon, 154. pešadijska divizija „Murge”',
  period: 'Hercegovina, februar 1943.', branch: 'Mitraljeske jedinice',
  note: 'Crveno-bele oznake samostalnog mitraljeskog bataljona; pripadnost određuju oznake, a ne trenutno oružje.',
  reference: murgeInfantry.reference,
}
