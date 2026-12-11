import { NearestFilter, NearestMipmapLinearFilter, SRGBColorSpace, TextureLoader } from 'three'
import others from '/data/pixelArt.json' with { type: 'json' }
import { loadGlb } from '/core3d/loaders.js'

/**
 * The other look of a model of pixel art (AR-51), `Osnovna` or `Pixel art`: each file a model wears, by its path under
 * assets/, is listed with the file of its other look by scripts/pixel-models.py and scripts/pixel-textures.py, under
 * `original` if it wears the pixel art, under `pixelArt` if its original.
 */
const assets = '/assets/'
const loader = new TextureLoader()
const loaded = new Map()

/** The path under assets/ of a file loaded from `url`, as the list names it. */
const pathOf = url => decodeURIComponent(new URL(url, location.href).pathname).replace(assets, '')

/** The other look of a picture loaded from a file, laid as `like` was, and drawn as its own look is; loaded once. */
function otherPicture(path, like, pixelArt) {
  if (!loaded.has(path)) loaded.set(path, loader.loadAsync(assets + path).then(map => {
    for (const key of ['wrapS', 'wrapT', 'rotation', 'flipY']) map[key] = like[key]
    for (const key of ['offset', 'repeat', 'center']) map[key].copy(like[key])
    map.colorSpace = SRGBColorSpace
    if (pixelArt) {
      map.magFilter = NearestFilter
      map.minFilter = NearestMipmapLinearFilter
    }
    return map
  }))
  return loaded.get(path)
}

/** The colour pictures of a model's other look, by the names of their materials; loaded once. */
function otherModel(path) {
  if (!loaded.has(path)) loaded.set(path, loadGlb({ file: path.replace(/^models\//, '') }).then(model => {
    const maps = new Map()
    model.traverse(({ material }) => [material ?? []].flat().forEach(({ name, map }) => map && maps.set(name, map)))
    return maps
  }))
  return loaded.get(path)
}

/** The look a file is worn in, `original` for pixel art and `pixelArt` for an original, and its other look's file. */
function otherOf(url) {
  const path = pathOf(url)
  for (const side of ['original', 'pixelArt']) if (others[side][path]) return [side, others[side][path]]
  return []
}

/** Each material under `root` worn in a look that has another, the look it has, and how its other picture is had. */
function lookSlots(root) {
  const slots = []
  root.traverse(object => {
    const [modelSide, model] = otherOf(object.userData.file ?? '/')
    if (model) object.traverse(({ material }) => [material ?? []].flat().forEach(slot => {
      if (slot.map) slots.push([slot, modelSide, () => otherModel(model).then(maps => maps.get(slot.name))])
    }))
    ;[object.material ?? []].flat().forEach(slot => {
      const [side, picture] = slot.map?.image?.src ? otherOf(slot.map.image.src) : []
      if (picture) slots.push([slot, side, () => otherPicture(picture, slot.map, side === 'pixelArt')])
    })
  })
  return slots
}

/**
 * The look the models under `root` wear unless `kept` holds what they wore, `pixelArt` or `original`, or none if they
 * have no other look.
 */
export function wornLook(root, kept) {
  const [, side] = lookSlots(root)[0] ?? []
  if (!side) return kept.size ? kept.worn : null
  return side === 'original' ? 'pixelArt' : 'original'
}

/** The models under `root` dressed in their other look, each picture they wore kept in `kept` to be put back. */
export async function wearOther(root, kept) {
  const slots = lookSlots(root)
  if (slots.length) kept.worn = wornLook(root, kept)
  await Promise.all(slots.map(async([slot, , other]) => {
    const map = await other()
    if (!map || kept.has(slot)) return
    kept.set(slot, slot.map)
    slot.map = map
    slot.needsUpdate = true
  }))
}

/** The pictures `kept` put back on their materials, the look they wore. */
export function wearOwn(kept) {
  for (const [slot, map] of kept) {
    slot.map = map
    slot.needsUpdate = true
  }
  kept.clear()
}
