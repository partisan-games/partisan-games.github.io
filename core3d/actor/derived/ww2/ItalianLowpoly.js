import { description as german, meshModel as sharedBody, catalogueFaces, withFace } from './GermanLowpoly.js'
import { models as capModels, wearPartisanCap } from './PartisanCap.js'
import { takeOffGasCan, takeOffHelmet } from '/core3d/actor/characters/germanHelmet.js'
import uniformDress from '/core3d/actor/characters/uniformDress.js'
import { accessory } from '/core3d/actor/characters/accessories.js'
import { murgeInfantry } from '/core/actor/soldiers/uniforms.js'
import italianCollar from '/core3d/actor/characters/italianCollar.js'

export const meshModel = sharedBody
export const description = { ...german, model: meshModel, firearm: 'carcanoM91', uniform: murgeInfantry }
export const models = [meshModel, description.twoHandedWeapon, ...capModels]
export const faces = catalogueFaces
const capCloths = new WeakMap()

function wearCap(mesh) {
  const skin = mesh.getObjectByProperty('isSkinnedMesh', true)
  const cloth = [skin.material].flat().find(material => material.name === 'mat_0-1507eda0.jpg')
  if (!cloth?.map) throw new Error('Dress the Italian before fitting his cloth cap')
  let material = capCloths.get(cloth.map)
  if (!material) {
    material = cloth.clone()
    material.name = 'italian-cap-cloth'
    material.map = cloth.map.clone()
    capCloths.set(cloth.map, material)
  }
  const cap = wearPartisanCap(mesh, { plainMaterial: material, tuck: false, fit: 1, wide: 1.06, sink: .24,
    shift: { size: .91, up: -.012, forward: .02, aside: 0, tilt: 0 } })
  const { uv } = cap.geometry.attributes
  let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity
  for (let i = 0; i < uv.count; i++) {
    minU = Math.min(minU, uv.getX(i)); maxU = Math.max(maxU, uv.getX(i))
    minV = Math.min(minV, uv.getY(i)); maxV = Math.max(maxV, uv.getY(i))
  }
  // Plain cloth on the back of the blouse; the same pixels, color and lighting model, without another image.
  const left = 160 / 512, top = 154 / 512, right = 236 / 512, bottom = 230 / 512
  const lowV = material.map.flipY ? 1 - bottom : top
  const width = (right - left) / (maxU - minU), height = (bottom - top) / (maxV - minV)
  material.map.repeat.set(width, height)
  material.map.offset.set(left - minU * width, lowV - minV * height)
  material.map.rotation = 0
  material.map.center.set(0, 0)
  material.map.updateMatrix()
  return cap
}

/** His plain side cap, borrowed from the partisan cap without its star, in grey-green, worn and moved as an accessory. */
export const sideCap = accessory('kapa', 'Bustina', capModels, wearCap, 'pokrivalo')

/** Shared body without a German helmet, gas-mask can or badges; he wears his cap (`sideCap`) on top, with no extra atlas. */
function dressedIn(file) {
  const cloth = uniformDress({ 'mat_0-1507eda0.jpg': `german-lowpoly/italian-grigioverde/${file}.webp` })
  const dresses = new Map()
  return ({ face } = {}) => {
    if (!dresses.has(face)) {
      const paint = withFace(cloth, face)
      dresses.set(face, mesh => {
        takeOffHelmet(mesh)
        takeOffGasCan(mesh)
        paint(mesh)
        italianCollar(mesh)
      })
    }
    return dresses.get(face)
  }
}

export const dressOf = dressedIn('uniform')
