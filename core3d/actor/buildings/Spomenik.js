import { loadedModel } from '/core3d/assets/models.js'

const monument = (file, size, texture, doubleSide) => ({ file: `building/monument/${file}.fbx`, size,
  texture: `pixel-art/${texture}`, pixelated: true, ...doubleSide && { doubleSide } })

/**
 * The partisan monuments of Yugoslavia, each `size` metres tall, in the pixel art of the concrete picture it is drawn with (AR-51); one with
 * `doubleSide` has faces turned inward, seen only from both sides.
 */
export const spomenici = {
  kosmaj: { name: 'Spomenik na Kosmaju', model: monument('kosmaj', 30, 'terrain/beton.webp') },
  'kosovska-mitrovica': { name: 'Spomenik u Kosovskoj Mitrovici',
    model: monument('kosovska-mitrovica', 19, 'walls/concrete_wall_2b.webp', true) },
  podgaric: { name: 'Spomenik na Podgariću', model: monument('podgaric', 10, 'terrain/concrete.webp') },
  kadinjaca: { name: 'Spomenik na Kadinjači', model: monument('kadinjaca', 15, 'terrain/beton.webp') },
  'ilirska-bistrica': { name: 'Spomenik u Ilirskoj Bistrici', model: monument('ilirska-bistrica', 8, 'terrain/beton.webp') },
}

/** The monument of `kind`, one of `spomenici`, standing on the ground at its middle. */
export default class Spomenik {
  constructor(kind) {
    this.mesh = loadedModel(spomenici[kind].model).clone(true)
  }
}
