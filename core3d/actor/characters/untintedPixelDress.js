import pixelDress from '/core3d/actor/characters/pixelDress.js'

/**
 * The dress of pixelDress, its pictures shown in their own colours, untinted by the colours of the materials they are
 * put on: the pictures of a model whose materials were coloured without them.
 */
export default function untintedPixelDress(maps) {
  return pixelDress(maps, { untinted: true })
}
