import { loadedModel } from '/core3d/assets/models.js'

const monument = (file, size, texture, doubleSide) => ({ file: `building/monument/${file}.fbx`, size,
  texture: `pixel-art/${texture}`, pixelated: true, ...doubleSide && { doubleSide } })

/**
 * The partisan monuments of Yugoslavia, each `size` metres tall, in the pixel art of the concrete picture it is drawn with (AR-51); one with
 * `doubleSide` has faces turned inward, seen only from both sides. In the open-air museum of the Spomenici each stands
 * at its `place`, `[x, z]` metres on the relief: where it stands in Yugoslavia, the map shrunk so that the walk between
 * neighbours takes 20 to 40 s and moved to the flattest ground near, under the `ambient` of its land.
 */
export const spomenici = {
  kosmaj: { name: 'Spomenik na Kosmaju', model: monument('kosmaj', 30, 'terrain/beton.webp'),
    year: 1971, place: [74, -16], ambient: 'deciduousForest' },
  'kosovska-mitrovica': { name: 'Spomenik u Kosovskoj Mitrovici',
    model: monument('kosovska-mitrovica', 19, 'walls/concrete_wall_2b.webp', true),
    year: 1973, place: [73, 111], ambient: 'hillAboveTown' },
  podgaric: { name: 'Spomenik na Podgariću', model: monument('podgaric', 10, 'terrain/concrete.webp'),
    year: 1967, place: [-53, -98], ambient: 'meadowHill' },
  kadinjaca: { name: 'Spomenik na Kadinjači', model: monument('kadinjaca', 15, 'terrain/beton.webp'),
    year: 1979, place: [56, 31], ambient: 'rockyPines' },
  'ilirska-bistrica': { name: 'Spomenik u Ilirskoj Bistrici', model: monument('ilirska-bistrica', 8, 'terrain/beton.webp'),
    year: 1965, place: [-100, -93], ambient: 'karst' },
}

/** The monument of `kind`, one of `spomenici`, standing on the ground at its middle. */
export default class Spomenik {
  constructor(kind) {
    this.mesh = loadedModel(spomenici[kind].model).clone(true)
  }
}
