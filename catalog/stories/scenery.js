import { gameTitles } from '/games.js'
import SceneryLayer, * as sceneryModule from '/core/SceneryLayer.js'
import sceneryArt from '/core/sceneryArt.js'
import GameObject2D, * as pictureModule from '/core/actor/GameObject2D.js'
import Sprite, * as spriteModule from '/core/actor/Sprite.js'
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
    id, name: names[id] ?? fallen[side], game: gameTitles('tenkici'), block: sceneryModule,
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
  { id: 'crkva-do-trsta', name: 'Crkva', game: gameTitles('to-trieste'), group: 'Zgrade', src: 'game-ready/scenery/crkva-do-trsta.webp' },
  { id: 'kamena-kuca-do-trsta', name: 'Kamena kuća', game: gameTitles('to-trieste'), group: 'Zgrade',
    src: 'game-ready/scenery/do-trsta/kuca-04.webp' },
  { id: 'kuca-sa-dimnjakom-do-trsta', name: 'Kuća (dimnjak)', game: gameTitles('to-trieste'), group: 'Zgrade',
    src: 'game-ready/scenery/do-trsta/kuca-07.webp' },
  { id: 'aerodrom-franjo-kluz', name: 'Zgrada aerodroma', game: gameTitles('franjo-kluz'), group: 'Zgrade',
    src: 'game-ready/scenery/franjo-kluz/aerodrom.webp' },
  { id: 'rusevina-franjo-kluz', name: 'Ruševina', game: gameTitles('franjo-kluz'), group: 'Zgrade',
    src: 'game-ready/scenery/franjo-kluz/ruina.webp' },
  { id: 'baza-vis', name: 'Viška baza', game: gameTitles('vis'), group: 'Zgrade',
    src: 'game-ready/scenery/vis/baza.webp', view: { onGround: false } },
  { id: 'ostrvo-vis', name: 'Ostrvo', game: gameTitles('vis'), group: 'Teren',
    src: 'game-ready/scenery/vis/ostrvo.webp', view: { scale: 2, onGround: false } },
  { id: 'sumarak', name: 'Šumarak', game: gameTitles('to-trieste'), group: 'Teren', src: 'game-ready/scenery/shumarak.webp' },
  { id: 'krater-neretva', name: 'Krater', game: gameTitles('neretva'), group: 'Tragovi rata', src: 'game-ready/scenery/neretva-crater.webp' },
  { id: 'granata', name: 'Granata', game: gameTitles('franjo-kluz'), group: 'Predmeti',
    src: iconImages.ammunition, view: { scale: 4, onGround: false } },
  { id: 'molotovljev-koktel-zuta-flasa', name: 'Molotovljev koktel (žuta flaša)', game: 'Katalog', group: 'Predmeti',
    src: 'game-ready/predmeti/molotov/yellow-lit.webp', view: { scale: 4, onGround: false } },
]

export const scenery = [
  ...props,
  {
    id: 'olupina-poljskog-topa', name: 'Olupina poljskog topa', game: 'Katalog', block: sceneryModule,
    catalogGroup: ['Scenografija', 'Olupine'],
    create: stage => put(stage, new SceneryLayer([{ id: 'field-gun-wreck', x: stage.width / 2, y: stage.groundY }])),
  },
  {
    id: 'molotovljev-koktel', name: 'Molotovljev koktel', game: 'Katalog', block: pictureModule,
    catalogGroup: ['Scenografija', 'Predmeti'], lookLabel: 'Stanje',
    looks: [
      { id: 'zapaljeno', name: 'Zapaljeno', value: 'game-ready/predmeti/molotov/lit.webp' },
      { id: 'nezapaljeno', name: 'Nezapaljeno', value: 'game-ready/predmeti/molotov/unlit.webp' },
    ],
    create: (stage, _way, src = 'game-ready/predmeti/molotov/lit.webp') => picture(stage, src, { scale: 4, onGround: false }),
  },
  {
    id: 'prskanje-vode', name: 'Prskanje vode', game: 'Katalog', block: spriteModule,
    catalogGroup: ['Scenografija', 'Efekti'],
    create: stage => put(stage, new Sprite('game-ready/effects/water-splash/splash.webp', {
      x: stage.width / 2, y: stage.groundY - 54, width: 256, height: 256,
      names: ['idle'], frameCount: 12, defaultAnimation: 'idle', animationTime: .96,
    })),
  },
  {
    id: 'sanduk-otpisani', name: 'Sanduk zaliha', game: gameTitles('otpisani'), block: supplyCrateModule,
    catalogGroup: ['Scenografija', 'Predmeti'],
    create: stage => put(stage, new SupplyCrate({ x: stage.width / 2, feet: stage.groundY })),
  },
  ...pictures.map(({ id, name, game, group, src, view }) => ({
    id, name, game, block: pictureModule, catalogGroup: ['Scenografija', group],
    create: stage => picture(stage, src, view),
  })),
  ...[['rov', 'Rov', 'trench'], ['gomila-kamenja', 'Gomila kamenja', 'stones']].map(([id, name, kind]) => ({
    id, name, game: gameTitles('neretva'), block: coverModule, catalogGroup: ['Scenografija', 'Zakloni'],
    create: stage => standing(stage, new Cover({ kind, scale: 2 })),
  })),
]
