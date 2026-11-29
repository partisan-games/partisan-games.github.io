/** Uniform types and explicitly marked historical casting estimates for reusable actors. */
export const germanField = {
  name: 'Poljska uniforma (feldgrau)', army: 'Nemačka kopnena vojska', branch: 'Pešadija',
  unit: '718. pešadijska divizija', period: 'Jugoslavija, 1941–mart 1943.',
  note: 'Pretpostavljena pripadnost prema poljskoj uniformi i ulozi pešadije; crtež ne potvrđuje divizijske oznake.',
  identification: 'estimated',
  reference: { title: 'Poljske jednobojne uniforme', href: '../docs/UNIFORME.md#poljske-jednobojne-uniforme' },
}

export const germanParatrooper = {
  name: 'Padobranski kombinezon i skakačka oprema', army: 'Nemačka vojska', branch: 'Padobranske jedinice',
  reference: { title: 'Padobranske uniforme', href: '../docs/UNIFORME.md#padobranske-uniforme' },
}

export const blackSS = {
  name: 'Crna uniforma sa SS oznakama', army: 'SS',
  unit: 'Operativna grupa Policije bezbednosti i SD za Srbiju (Einsatzgruppe Serbien)',
  period: 'Srbija, 1941.', identification: 'estimated',
  note: 'Pretpostavljena pripadnost prema crnoj SS uniformi i ulozi okupacione bezbednosne formacije. Art je stilizovan; oznake, naoružanje i komplet nisu potvrđen prikaz ove jedinice.',
  reference: { title: 'Mapa uniformi i oznaka', href: '../docs/UNIFORME.md' },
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

/** Historical affiliations belong to this reconstruction, not to every wearer of the uniform. */
export const drvarParatrooper = {
  ...germanParatrooper, army: 'Waffen-SS',
  unit: '500. SS padobranski bataljon', period: 'Drvar, 25. maj 1944.',
  reference: { title: 'Bataljonska zapovest za desant, 23. maj 1944, str. 34–38 PDF-a', href: 'https://znaci.org/zb/4_4_25_2.pdf' },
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

export const kraljevoInfantry = {
  ...germanField, unit: '717. pešadijska divizija', period: 'Kraljevo, oktobar 1941.',
  note: 'Pretpostavljena pripadnost modela istorijskoj odbrani Kraljeva iz 717. divizije; uniforma ne potvrđuje jedinicu. Isti model se koristi i u drugim igrama.',
  reference: { title: 'Izveštaji 717. divizije — Kraljevo', href: 'https://znaci.org/dokument.php?br=295' },
}

/** The imported rifleman's original cloth is blue-grey; the olive pixel repaint is a separate outfit. */
export const germanBlueGrey = {
  ...kraljevoInfantry, name: 'Plavosiva uniforma',
  note: 'Pretpostavljena pripadnost ulozi odbrane Kraljeva; originalna tekstura je plavosiva, ne feldgrau. Sama boja ne potvrđuje rod ili jedinicu.',
}

export const germanLateInfantry = {
  ...germanField, unit: '117. lovačka divizija', period: 'Jugoslavija, 1943–1944.',
  note: 'Pretpostavljena pripadnost prema jednobojnoj poljskoj uniformi i pešadijskoj ulozi; jedinica je nastala preformiranjem 717. pešadijske divizije. Nije identifikacija po oznakama.',
  reference: { title: 'Istorijat divizija — Bundesarchiv', href: 'https://www.bundesarchiv.de/das-bundesarchiv/aus-unserer-archivarbeit/digitalisierte-bestaende-der-abteilung-militaerarchiv/' },
}

export const ssField = {
  name: 'Poljska uniforma sa SS oznakama', army: 'Waffen-SS', branch: 'Brdska pešadija',
  unit: '7. SS dobrovoljačka brdska divizija „Prinz Eugen”', period: 'Jugoslavija, 1942–1944.',
  identification: 'estimated',
  note: 'Pretpostavljena pripadnost prema SS poljskom izgledu i ulozi. Divizijski znak i komplet brdske opreme nisu potvrđeni na modelu.',
  reference: { title: 'Dokumenti o 7. SS diviziji', href: 'https://znaci.org/odrednica.php?slug=7-ss-divizija-prinz-eugen' },
}

export const germanSecurityAgent = {
  ...blackSS, name: 'Civilno odelo', branch: 'Policija bezbednosti / SD',
  note: 'Pretpostavljena pripadnost prema ulozi okupacionog agenta; civilno odelo samo po sebi ne određuje službu ili jedinicu.',
}

export const drvarGroundSoldier = {
  ...germanField, army: 'Waffen-SS', branch: 'Padobranske jedinice',
  unit: drvarParatrooper.unit, period: drvarParatrooper.period,
  note: 'Pretpostavljena pripadnost zemaljskog borca desantu 500. SS bataljona; bluza M43 je približan izgled, bez potvrde jedinice na samom atlasu.',
  reference: drvarParatrooper.reference,
}
