import { burningSpots, defaultColumn } from '/core/objects/BattleBackground.js'

/**
 * The places of the Syrmian Front's duels for BattleBackground; city, bihac, drvar and uzice are not in the order the
 * rounds are fought in.
 */
export const battlefields = {
  city: {
    src: 'background/razrusen-grad-ww2-pixel.webp', width: 724, height: 543, ground: 395 / 543,
    props: [
      { id: 'opel-blitz', x: 535, y: 766, scale: .43 },
      { id: 'partisan-fallen-prone', x: 997, y: 786, scale: .46, flip: true },
    ],
    pozari: [
      { x: 176, y: 365, velicina: 1, faza: 0 },
      { x: 520, y: 241, velicina: .65, faza: 2.7 },
      { x: 604, y: 230, velicina: .4, faza: 5.1 },
    ],
    stuboviDima: [
      { x: 520, y: 241, faza: 2.7, broj: 32, trajanje: 16, speed: 18, vetar: 1.9, sirenje: 4.1, vijuganje: 5, seme: 1.3, nijansa: 36 },
      { x: 604, y: 230, faza: 5.1, broj: 26, trajanje: 17, speed: 16, vetar: 5.4, sirenje: 6.2, vijuganje: 11, seme: 4.7, nijansa: 45 },
    ],
  },
  // its source pixels halved
  bihac: {
    src: 'background/bihac-ww2-pixel.webp', width: 768, height: 512, ground: 818 / 1024,
    props: [
      { id: 'blood-smear', x: 358, y: 806, scale: .32 },
      { id: 'partisan-fallen-prone', x: 367, y: 801, scale: .43 },
    ],
    pozari: [{ x: 85, y: 272, velicina: .55, faza: 0 }, { x: 705, y: 284, velicina: .6, faza: 2.7 }],
    stuboviDima: [{ x: 388, y: 249, faza: 1.2, seme: 1.3, ...defaultColumn }],
  },
  // the raid of May 1944, with nothing burning
  drvar: {
    src: 'background/drvar-spring-1944-pixel.webp', width: 768, height: 512, ground: 814 / 1024,
    props: [
      { id: 'german-fallen-supine', x: 1120, y: 775, scale: .42, flip: true },
      { id: 'partisan-fallen-prone', x: 461, y: 802, scale: .51, flip: true },
    ],
    pozari: [], stuboviDima: [],
  },
  uzice: {
    src: 'background/uzice-ww2-pixel.webp', width: 768, height: 512, ground: 813 / 1024,
    props: [
      { id: 'partisan-fallen-prone', x: 1338, y: 789, scale: .44 },
    ],
    pozari: [{ x: 670, y: 295, velicina: .6, faza: 0 }, { x: 500, y: 270, velicina: .3, faza: 4.2 }],
    stuboviDima: [{ x: 610, y: 254, faza: 2.4, seme: 3.6, ...defaultColumn }],
  },
  sremFront1944: {
    label: 'Syrmian Front, October 1944',
    src: 'background/srem-crno-belo/jesen-1944.webp', width: 768, height: 512, ground: 900 / 1024,
    paintedSmoke: true, preserveAspect: true,
    props: [
      { id: 'pak38', x: 1050, y: 865, scale: .49 },
      { id: 'german-fallen-supine', x: 1001, y: 885, scale: .42, flip: true },
      { id: 'blood-patch', x: 485, y: 895, scale: .42 },
      { id: 'partisan-fallen-prone', x: 501, y: 890, scale: .55, flip: true },
    ],
    // three, as the owner chose: the broken roof, the trench timber and a farm on the plain
    ...burningSpots([[280, 800, .3, 0, 1.1], [960, 820, .2, 4.1, 3.4], [1160, 685, .15, 1.4, 5.2]]),
  },
  // Selected animated Batina: sky, drifting clouds, environment and ambient characters.
  batina: {
    label: 'Batina, November 1944',
    src: 'background/srem-crno-belo/batina.webp', layers: 'background/batina-1944/', actors: false, preserveAspect: true,
    skyColors: ['#dedede', '#f4f4f4'],
    cloudFilter: 'grayscale(100%)',
    width: 768, height: 512, ground: 930 / 1024, pozari: [], stuboviDima: [],
    props: [
      { id: 'partisan-fallen-prone', x: 461, y: 916, scale: .47, flip: true },
      { id: 'blood-smear', x: 1037, y: 920, scale: .39 },
      { id: 'german-fallen-supine', x: 1047, y: 916, scale: .52, flip: true },
    ],
  },
  sremFront1945: {
    label: 'Syrmian Front, April 1945',
    src: 'background/srem-crno-belo/prolece-1945.webp', width: 768, height: 512, ground: 930 / 1024,
    paintedSmoke: true, preserveAspect: true,
    props: [
      { id: 'field-gun-wreck', x: 1340, y: 920, scale: .42 },
      { id: 'opel-blitz', x: 1233, y: 920, scale: .39, flip: true },
      { id: 'german-fallen-supine', x: 1093, y: 915, scale: .44 },
      { id: 'blood-pool', x: 449, y: 925, scale: .38 },
      { id: 'partisan-fallen-prone', x: 462, y: 920, scale: .56 },
    ],
    // the ruined house, the trench and the wrecked gun
    ...burningSpots([[310, 820, .3, 3.2, 3.9], [960, 860, .2, .9, 2.1], [1340, 908, .2, 5.3, 4.6]]),
  },
}
