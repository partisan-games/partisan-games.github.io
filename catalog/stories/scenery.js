import SceneryLayer, * as sceneryModule from '/core/SceneryLayer.js'
import sceneryArt from '/core/sceneryArt.js'
import GameObject2D, * as pictureModule from '/core/actor/sprites/GameObject2D.js'
import Sprite, * as spriteModule from '/core/actor/sprites/Sprite.js'
import Cover, * as coverModule from '/core/objects/Cover.js'
import SupplyCrate, * as supplyCrateModule from '/core/objects/SupplyCrate.js'
import { iconImages } from '/core/io/icons.js'

/** Adds a still prop to the stage. */
const put = (stage, prop) => {
  stage.add(prop)
  return prop
}

const fallen = { partisan: 'Pali partizan', german: 'Pali Nemac', italian: 'Pali Italijan' }
const names = { 'blood-patch': 'Mrlja krvi', 'blood-smear': 'Razmazana krv', 'blood-pool': 'Lokva krvi' }
const groups = { fallen: 'Pali borci', blood: 'Krv' }

/**
 * The still props games lay over their battlefields, one story each, in the group of what they are; the wrecks are
 * the dead state of their vehicles and guns, shown in those stories.
 */
const props = Object.entries(sceneryArt).filter(([, art]) => art.kind !== 'wreck').map(([id, art]) => {
  const [side] = id.split('-')
  return {
    id, name: names[id] ?? fallen[side], block: sceneryModule,
    catalogGroup: ['Scenografija', groups[art.kind]],
    create: stage => put(stage, new SceneryLayer([{ id, x: stage.width / 2, y: stage.groundY }])),
  }
})

/** A picture standing on the middle of the ground line, its bottom on it. */
const standing = (stage, prop) => {
  Object.assign(prop, { x: stage.width / 2, y: stage.groundY - prop.height / 2 })
  return put(stage, prop)
}

/** Fit the whole picture on the stage after it loads, above the horizon or on the ground line. */
const picture = (stage, src, { scale = 1, onGround = true } = {}) => {
  const height = stage.groundY
  const prop = new GameObject2D(src, { x: stage.width / 2, y: height / 2, scale })
  prop.imageLoaded.then(() => {
    const fit = Math.min(1, stage.width * .9 / prop.width, height * .9 / prop.height)
    prop.width *= fit
    prop.height *= fit
    if (onGround) prop.placeOnGround(stage.groundY)
  })
  return put(stage, prop)
}

const pictures = [
  { id: 'hrast-krupanj', name: 'Hrast (bočno)', group: 'Teren', src: 'background/krupanj-mirno/hrast.webp', view: { scale: .4 } },
  { id: 'grab-krupanj', name: 'Grab (bočno)', group: 'Teren', src: 'background/krupanj-mirno/grab.webp', view: { scale: .4 } },
  { id: 'zbun-krupanj', name: 'Žbun (bočno)', group: 'Teren', src: 'background/krupanj-mirno/zbun-bocno.webp' },
  { id: 'trava-krupanj', name: 'Mokra trava', group: 'Teren', src: 'background/krupanj-mirno/trava.webp', view: { onGround: false } },
  { id: 'zemlja-krupanj', name: 'Mokra zemlja', group: 'Teren', src: 'background/krupanj-mirno/zemlja.webp', view: { onGround: false } },
  { id: 'rov-neretva-sneg', name: 'Rov (sneg)', group: 'Zakloni', src: 'background/neretva-mirno/rov.webp' },
  { id: 'kamenje-neretva-sneg', name: 'Gomila kamenja (sneg)', group: 'Zakloni', src: 'background/neretva-mirno/kamenje.webp' },
  { id: 'crkva-do-trsta', name: 'Crkva', group: 'Građevine', src: 'game-ready/scenery/crkva-do-trsta.webp' },
  { id: 'kamena-kuca-do-trsta', name: 'Kamena kuća', group: 'Građevine',
    src: 'game-ready/scenery/do-trsta/kuca-04.webp' },
  { id: 'kuca-sa-dimnjakom-do-trsta', name: 'Kuća (dimnjak)', group: 'Građevine',
    src: 'game-ready/scenery/do-trsta/kuca-07.webp' },
  { id: 'aerodrom-franjo-kluz', name: 'Zgrada aerodroma', group: 'Građevine',
    src: 'game-ready/scenery/franjo-kluz/aerodrom.webp' },
  { id: 'rusevina-franjo-kluz', name: 'Ruševina', group: 'Ruine',
    src: 'game-ready/scenery/franjo-kluz/ruina.webp' },
  { id: 'baza-vis', name: 'Viška baza', group: 'Građevine',
    src: 'game-ready/scenery/vis/baza.webp', view: { onGround: false } },
  { id: 'ostrvo-vis', name: 'Ostrvo', group: 'Teren',
    src: 'game-ready/scenery/vis/ostrvo.webp', view: { scale: 2, onGround: false } },
  { id: 'sumarak', name: 'Šumarak', group: 'Teren', src: 'game-ready/scenery/shumarak.webp' },
  { id: 'krater-neretva', name: 'Krater', group: 'Tragovi rata', src: 'game-ready/scenery/neretva-crater.webp' },
  { id: 'granata', name: 'Granata', group: 'Predmeti',
    src: iconImages.ammunition, view: { scale: 4, onGround: false } },
  { id: 'nagazna-mina', name: 'Nagazna mina', group: 'Predmeti',
    src: 'game-ready/predmeti/krupanj-mine.webp', view: { scale: 4, onGround: false } },
  { id: 'molotovljev-koktel-zuta-flasa', name: 'Molotovljev koktel (žuta flaša)', group: 'Predmeti',
    src: 'game-ready/predmeti/molotov/yellow-lit.webp', view: { scale: 4, onGround: false } },
]

export const scenery = [
  ...props,
  ...[
    ['grahovo-pozadina', 'Grahovo', 'grahovo-1941-war-sparse-static.webp', 'ustanak-mirno/grahovo.webp'],
    ['vilusi-pozadina', 'Vilusi', 'vilusi-1941-static.webp', 'ustanak-mirno/vilusi.webp'],
    ['niksic-pozadina', 'Nikšić', 'niksic-1941-static.webp', 'ustanak-mirno/niksic.webp'],
    ['srem-jesen-pozadina', 'Srem (jesen 1944)', 'sremski-front-1944-static.webp', 'srem-mirno/jesen-1944.webp', 'srem-crno-belo/jesen-1944.webp'],
    ['srem-prolece-pozadina', 'Srem (proleće 1945)', 'sremski-front-1945-static.webp', 'srem-mirno/prolece-1945.webp', 'srem-crno-belo/prolece-1945.webp'],
    ['batina-pozadina', 'Batina', 'batina-1944/base.webp', 'srem-mirno/batina.webp', 'srem-crno-belo/batina.webp'],
    ['neretva-nemci-pozadina', 'Neretva (Nemci)', 'neretva-1943-nemci.webp', 'neretva-mirno/nemci.webp', 'neretva-proba/nemci.webp', 'neretva-zima/nemci.webp'],
    ['neretva-cetnici-pozadina', 'Neretva (četnici)', 'neretva-1943-cetnici.webp', 'neretva-mirno/cetnici.webp', null, 'neretva-zima/cetnici.webp'],
  ].map(([id, name, original, revised, monochrome, winter]) => ({
    id, name, block: pictureModule, catalogGroup: ['Scenografija', 'Pozadine'],
    looks: [
      ...winter ? [{ id: 'zimska', name: 'Zimska (u boji)', value: `background/${winter}` }] : [],
      ...monochrome ? [{ id: 'crno-bela', name: 'Crno-bela (novi crtež)', value: `background/${monochrome}` }] : [],
      { id: 'mirnija', name: 'Mirnija', value: `background/${revised}` },
      { id: 'original', name: 'Original', value: `background/${original}` },
    ],
    create: (stage, _way, src = `background/${winter ?? monochrome ?? revised}`) => picture(stage, src, { scale: .3, onGround: false }),
  })),
  {
    id: 'presek-zemlje-ustanak', name: 'Presek zemlje', block: pictureModule,
    catalogGroup: ['Scenografija', 'Teren'],
    looks: [
      { id: 'povrsina', name: 'Površina', value: 'background/ustanak-mirno/tlo.webp' },
      { id: 'krater', name: 'Zid kratera', value: 'background/ustanak-mirno/zid.webp' },
      { id: 'nagorelo', name: 'Nagorela ivica', value: 'background/ustanak-mirno/ivica.webp' },
    ],
    create: (stage, _way, src = 'background/ustanak-mirno/tlo.webp') => picture(stage, src, { onGround: false }),
  },
  {
    id: 'dim-pramenovi', name: 'Dim (pramenovi)', block: spriteModule,
    catalogGroup: ['Scenografija', 'Efekti'],
    create: stage => put(stage, new Sprite('game-ready/efekti/dim-pramenovi/sprites.webp', {
      x: stage.width / 2, y: stage.groundY - 64, width: 128, height: 128,
      names: ['idle'], frameCount: 8, defaultAnimation: 'idle', animationTime: 1.6,
    })),
  },
  {
    id: 'olupina-poljskog-topa', name: 'Olupina poljskog topa', block: sceneryModule,
    catalogGroup: ['Scenografija', 'Olupine'],
    create: stage => put(stage, new SceneryLayer([{ id: 'field-gun-wreck', x: stage.width / 2, y: stage.groundY }])),
  },
  {
    id: 'molotovljev-koktel', name: 'Molotovljev koktel', block: pictureModule,
    catalogGroup: ['Scenografija', 'Predmeti'],
    looks: [
      { id: 'zapaljeno', name: 'Zapaljeno', value: 'game-ready/predmeti/molotov/lit.webp' },
      { id: 'nezapaljeno', name: 'Nezapaljeno', value: 'game-ready/predmeti/molotov/unlit.webp' },
    ],
    create: (stage, _way, src = 'game-ready/predmeti/molotov/lit.webp') => picture(stage, src, { scale: 4, onGround: false }),
  },
  {
    id: 'prskanje-vode', name: 'Prskanje vode', block: spriteModule,
    catalogGroup: ['Scenografija', 'Efekti'],
    create: stage => put(stage, new Sprite('game-ready/effects/water-splash/splash.webp', {
      x: stage.width / 2, y: stage.groundY - 54, width: 256, height: 256,
      names: ['idle'], frameCount: 12, defaultAnimation: 'idle', animationTime: .96,
    })),
  },
  {
    id: 'sanduk-otpisani', name: 'Sanduk zaliha', block: supplyCrateModule,
    catalogGroup: ['Scenografija', 'Predmeti'],
    create: stage => put(stage, new SupplyCrate({ x: stage.width / 2, feet: stage.groundY })),
  },
  ...pictures.map(({ id, name, group, src, view }) => ({
    id, name, block: pictureModule, catalogGroup: ['Scenografija', group],
    create: stage => picture(stage, src, view),
  })),
  ...[['rov', 'Rov', 'trench'], ['gomila-kamenja', 'Gomila kamenja', 'stones']].map(([id, name, kind]) => ({
    id, name, block: coverModule, catalogGroup: ['Scenografija', 'Zakloni'],
    create: stage => standing(stage, new Cover({ kind, scale: 2 })),
  })),
]
