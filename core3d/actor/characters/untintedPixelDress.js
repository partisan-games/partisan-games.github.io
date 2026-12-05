import pixelDress from '/core3d/actor/characters/pixelDress.js'

/**
 * The dress of pixelDress, its pictures shown in their own colours, untinted by the colours of the materials they are
 * put on: the pictures of a model whose materials were coloured without them.
 */
export default function untintedPixelDress(maps) {
  const pictures = pixelDress(maps)
  return mesh => {
    pictures(mesh)
    mesh.traverse(part => {
      if (!part.isMesh) return
      for (const material of [].concat(part.material))
        if (Object.hasOwn(maps, material.name)) material.color.setHex(0xffffff)
    })
  }
}
