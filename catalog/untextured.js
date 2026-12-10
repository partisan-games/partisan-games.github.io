import { Color, MeshLambertMaterial, SRGBColorSpace } from 'three'

const white = new Color(1, 1, 1)
/** The material of the army markings laid on a model as pictures (scripts/glb-decals.py): bare, they are blank patches. */
const markings = 'Markings'
const averages = new WeakMap()

/** The mean colour of RGBA pixels, each counted by how opaque it is, in sRGB from 0 to 1; none if all are clear. */
export function meanColour(pixels) {
  const sum = [0, 0, 0]
  let weight = 0
  for (let i = 0; i < pixels.length; i += 4) {
    const alpha = pixels[i + 3]
    for (let k = 0; k < 3; k++) sum[k] += pixels[i + k] * alpha
    weight += alpha
  }
  return weight ? sum.map(value => value / weight / 255) : null
}

/**
 * The mean colour of a picture, read once, or none where it cannot be read, as before it loads; a picture made in code,
 * as a tank's treads, of its RGBA pixels, as it cannot be drawn on a canvas.
 */
function averageOf(map) {
  if (averages.has(map)) return averages.get(map)
  const { image } = map
  const made = image?.data instanceof Uint8Array && image.data.length === image.width * image.height * 4
  const context = image?.width && !made ? document.createElement('canvas').getContext('2d', { willReadFrequently: true }) : null
  let colour = null
  if (made) {
    const mean = meanColour(image.data)
    if (mean) colour = new Color().setRGB(...mean, SRGBColorSpace)
  } else if (context) {
    context.canvas.width = context.canvas.height = 8
    context.drawImage(image, 0, 0, 8, 8)
    const mean = meanColour(context.getImageData(0, 0, 8, 8).data)
    if (mean) colour = new Color().setRGB(...mean, SRGBColorSpace)
  }
  averages.set(map, colour)
  return colour
}

/**
 * The pictures of the materials under `root` taken off, so that the model is seen bare, in its materials' colours;
 * a material with a colour of its own for that, `userData.bare` in sRGB (the GLB's extras), takes it, as the treads
 * that share the body's picture; a white material, whose picture alone gives it its colour, takes the model's `paint`,
 * in sRGB, or else the mean colour of its picture.
 * An unlit material, whose shade is painted in its picture, would be a flat blot bare, so its meshes wear a lit one of
 * its colour instead.
 * The meshes of the markings are hidden instead, as they are nothing but their picture.
 * Each material taken is kept in `taken` with its picture and colour, to be given them back. Called each frame, it also
 * bares a picture a dress puts on after the model is made.
 */
export function takeMaps(root, taken, paint) {
  root.traverse(object => {
    const slots = [object.material ?? []].flat()
    slots.forEach((slot, index) => {
      if (slot.name === markings) {
        if (!taken.has(slot)) taken.set(slot, { worn: [], hidden: [] })
        if (object.visible) taken.get(slot).hidden.push(object)
        object.visible = false
        return
      }
      if (slot.map) {
        taken.set(slot, { map: slot.map, color: slot.color?.clone(), worn: [] })
        const own = slot.userData?.bare
        const colour = own ? new Color().setRGB(...own, SRGBColorSpace)
          : slot.color?.equals(white) && (paint ? new Color().setRGB(...paint, SRGBColorSpace) : averageOf(slot.map))
        if (colour) slot.color.copy(colour)
        slot.map = null
        slot.needsUpdate = true
        if (slot.isMeshBasicMaterial) taken.get(slot).lit = new MeshLambertMaterial({ color: slot.color, side: slot.side,
          transparent: slot.transparent, opacity: slot.opacity, alphaTest: slot.alphaTest, vertexColors: slot.vertexColors })
      }
      const { lit, worn } = taken.get(slot) ?? {}
      if (!lit) return
      worn.push([object, index])
      if (Array.isArray(object.material)) object.material[index] = lit
      else object.material = lit
    })
  })
}

/** Whether a material under `root` wears a picture, or one is `taken` off: a model without any looks the same bare. */
export function hasMaps(root, taken) {
  let found = taken.size > 0
  root.traverse(({ material }) => {
    found ||= [material ?? []].flat().some(slot => slot.map)
  })
  return found
}

/**
 * The pictures and colours `taken` off put back on their materials, unless another picture was put on since, the
 * unlit materials back on their meshes, and the markings shown again.
 */
export function giveMaps(taken) {
  for (const [slot, { map, color, lit, worn, hidden }] of taken) {
    if (hidden) {
      for (const object of hidden) object.visible = true
      continue
    }
    for (const [object, index] of worn)
      if (Array.isArray(object.material)) object.material[index] = slot
      else object.material = slot
    lit?.dispose()
    if (slot.map) continue
    slot.map = map
    if (color) slot.color.copy(color)
    slot.needsUpdate = true
  }
  taken.clear()
}
