import { LinearFilter, MathUtils, SRGBColorSpace } from 'three'
import { createTexture } from '/core3d/helpers.js'
import { createHillyTerrain } from '/core3d/ground.js'
import { parkedAircraft } from './aircraftLayout.js'
import { runway } from './airfieldMarkings.js'

function patch(x, z, kind) {
  const [a, b, c] = [[.071, .023, .089], [.053, .061, .043]][kind]
  const wave = Math.sin(x * a + z * b + kind * 2.3) + Math.sin(z * c - x * .037 + 1.7 + kind)
    + .6 * Math.sin((x - z * kind) * .19)
  return MathUtils.clamp((wave - (kind ? .9 : .4)) / 1.2, 0, 1)
}

function groundPicture(file) {
  const texture = createTexture({ file, repeat: 140 })
  texture.colorSpace = SRGBColorSpace
  texture.magFilter = LinearFilter
  texture.anisotropy = 8
  return texture
}

function setMeadowMaterial(ground) {
  const grass = groundPicture('terrain/meadow.jpg')
  ground.material.map = grass
}

function tintGroundCover(ground) {
  const { position, color } = ground.geometry.attributes
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), z = position.getZ(i)
    const dry = MathUtils.smoothstep(patch(x, z, 0) + .1, .3, .7)
    const bare = MathUtils.smoothstep(patch(x, z, 1) + .1, .3, .7)
    const offset = i * 3
    color.array[offset] *= 1 - .15 * bare
    color.array[offset + 1] *= 1 - .05 * dry - .22 * bare
    color.array[offset + 2] *= 1 - .18 * dry - .34 * bare
  }
  color.needsUpdate = true
}

function heightSampler(geometry, segments) {
  const { position } = geometry.attributes
  const stride = segments + 1
  const startX = position.getX(0), startZ = position.getZ(0)
  const stepX = position.getX(1) - startX, stepZ = position.getZ(stride) - startZ
  return (x, z) => {
    const gx = MathUtils.clamp((x - startX) / stepX, 0, segments - 1e-6)
    const gz = MathUtils.clamp((z - startZ) / stepZ, 0, segments - 1e-6)
    const column = Math.floor(gx), row = Math.floor(gz)
    const u = gx - column, v = gz - row
    const a = row * stride + column, b = a + 1, c = a + stride, d = c + 1
    const top = MathUtils.lerp(position.getY(a), position.getY(b), u)
    const bottom = MathUtils.lerp(position.getY(c), position.getY(d), u)
    return MathUtils.lerp(top, bottom, v)
  }
}

export async function createRajlovacTerrain(approachStart, exit) {
  const size = 1300, segments = 96
  const ground = await createHillyTerrain({
    size, segments, factorX: 1.7, factorZ: 2.3, factorY: 18, aboveSea: .35,
    terrainColors: [0x9ca17c, 0x879174, 0x74836e, 0x69786f],
  })
  const { position } = ground.geometry.attributes
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), z = position.getZ(i)
    const apron = 1 - MathUtils.smoothstep(Math.hypot(x, z), 80, 108)
    const hangars = 1 - MathUtils.smoothstep(Math.hypot(x - 85, z - 10), 28, 44)
    const runwayX = 1 - MathUtils.smoothstep(Math.abs(x - runway.x), runway.width / 2 + 2, runway.width + 12)
    const runwayZ = 1 - MathUtils.smoothstep(Math.abs(z - runway.z), runway.length / 2, runway.length / 2 + 35)
    const aircraftPads = parkedAircraft.reduce((weight, aircraft) => Math.max(weight,
      1 - MathUtils.smoothstep(Math.hypot(x - aircraft.x, z - aircraft.z), 14, 24)), 0)
    const exitPad = 1 - MathUtils.smoothstep(Math.hypot(x - exit.x, z - exit.z), 8, 20)
    const approachLength = 1 - MathUtils.smoothstep(Math.abs(z - approachStart.z), 30, 70)
    const approachCenter = approachStart.x + 5 * Math.sin((z - approachStart.z) / 25)
    const approachWidth = 1 - MathUtils.smoothstep(Math.abs(x - approachCenter), 10, 28)
    const approach = approachLength * approachWidth
    const flat = Math.max(apron, hangars, runwayX * runwayZ, aircraftPads, exitPad, approach)
    position.setY(i, position.getY(i) * (1 - flat))
  }
  position.needsUpdate = true
  ground.geometry.computeVertexNormals()
  ground.geometry.computeBoundingBox()
  ground.geometry.computeBoundingSphere()

  tintGroundCover(ground)
  setMeadowMaterial(ground)
  return { ground, heightAt: heightSampler(ground.geometry, segments) }
}
