import { NearestFilter, NearestMipmapLinearFilter, SRGBColorSpace, TextureLoader } from 'three'
import { assets } from '/config.js'

const mitchellMaps = {
  'DVIG_LEV-FACES': 'engines', 'DVIG_PRAV-FACES': 'engines',
  'KRILO_LEV-FACES': 'left-wing', 'Line02-FACES': 'right-wing',
  'Line03-FACES': 'tailplane', 'Line04-FACES': 'tailplane',
  'Line13-FACES': 'left-fin', 'Line15-FACES': 'right-fin',
  'NOS-FACES': 'nose', 'S_22-FACES': 'fuselage',
}

/**
 * Replace this instance's materials while keeping its UVs, props and flight state, with the pictures of the `look` folder
 * of the model's; `pixelated` pictures are drawn sharp, the others as the pictures they replace.
 */
async function bomberLooks(mesh, scope, folder, maps, glazing = [], { look = 'pixel-art', pixelated = true } = {}) {
  const materials = new Map(), parts = [], sources = new Map()
  const loader = new TextureLoader()
  function paint(original) {
    if (materials.has(original)) return materials.get(original)
    const name = Object.hasOwn(maps, original.name) && maps[original.name]
    if (!name && !glazing.includes(original.name)) return original
    const material = original.clone()
    materials.set(original, material)
    if (name) sources.set(name, original.map)
    else {
      material.color.setHex(0x6b7e78)
      material.roughness = .32
      material.opacity = .5
    }
    scope.add(() => material.dispose())
    return material
  }
  mesh.traverse(part => {
    if (!part.isMesh) return
    const original = part.material
    const painted = Array.isArray(original) ? original.map(paint) : paint(original)
    parts.push({ part, original, painted })
  })
  const loaded = new Map(await Promise.all([...sources].map(async([name, source]) => {
    const map = await loader.loadAsync(assets.models + `aircraft/${folder}/${look}/${name}.webp`)
    map.wrapS = source.wrapS
    map.wrapT = source.wrapT
    map.offset.copy(source.offset)
    map.repeat.copy(source.repeat)
    map.rotation = source.rotation
    map.center.copy(source.center)
    map.flipY = source.flipY
    map.colorSpace = SRGBColorSpace
    map.magFilter = pixelated ? NearestFilter : source.magFilter
    map.minFilter = pixelated ? NearestMipmapLinearFilter : source.minFilter
    scope.add(() => map.dispose())
    return [name, map]
  })))
  for (const [original, material] of materials) {
    const map = loaded.get(maps[original.name])
    if (map) material.map = map
  }
  return pixelArt => {
    for (const { part, original, painted } of parts)
      part.material = pixelArt ? painted : original
  }
}

export const mitchellLooks = (mesh, scope) => bomberLooks(mesh, scope, 'north-american-b-25-mitchell', mitchellMaps,
  ['Sphere02-FACES', 'TUREL-FACES', 'TUREL01-FACES'])

/** The pictures of the Do 17 that carry its markings: the wings, the fuselage and the two fins. */
const do17Markings = {
  'kr20-FACES': 'wing-left', 'kr21-FACES': 'wing-right', 'fuz-FACES': 'fuselage',
  'Object16-FACES': 'fin-left', 'Object01-FACES': 'fin-right',
}

/** The Do 17 in the markings of the NDH air force of 1941–1944, the red and white chequerboard. */
export const do17NdhLooks = (mesh, scope) => bomberLooks(mesh, scope, 'dornier-do-17', do17Markings, [],
  { look: 'ndh', pixelated: false })
