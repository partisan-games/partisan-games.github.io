import { BufferGeometry, Float32BufferAttribute, LinearFilter, LinearMipmapLinearFilter, MathUtils, Mesh, MeshLambertMaterial, SRGBColorSpace } from 'three'
import { createTexture } from '/core3d/helpers.js'
import { createHillyTerrain } from '/core3d/ground.js'

/*
 * The ground after the map "Napad na aerodrom Rajlovac" of the Geographic Institute of the JNA
 * (scenes/rajlovac/README.md#rajlovac-1011-avgust-1943), shortened to the size of the game: x runs east, z south. The field lies on
 * the plain of the Bosna, which flows north past its west side, where the Miljacka joins it from the south-east; the
 * railway and the road run along its east side, toward Sarajevo in the south-east, and beyond them rise the hill of
 * Rajlovac and Strane, with Reljevo and Dobroševići on the heights to the north.
 */
const bosna = Array.from({ length: 19 }, (_, i) => {
  const z = -450 + i * 50
  return { x: -178 + 14 * Math.sin(z / 45) + (z < -150 ? ((-150 - z) / 300) ** 2 * 160 : 0), z }
})
const miljacka = Array.from({ length: 9 }, (_, i) => {
  const t = i / 8
  return { x: MathUtils.lerp(40, -175, t) + 10 * Math.sin(t * 9), z: MathUtils.lerp(450, 110, t) }
})
/** The railway Sarajevo–Visoko east of the field, as x at z. */
const railwayAt = z => 112 + .15 * z
const railway = [{ x: railwayAt(-450), z: -450 }, { x: railwayAt(450), z: 450 }]
const road = railway.map(({ x, z }) => ({ x: x + 9, z }))
export const rivers = [bosna, miljacka]
const riverHalfWidth = 9

function distanceToLine(x, z, line) {
  let nearest = Infinity
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i]
    const dx = b.x - a.x, dz = b.z - a.z
    const t = MathUtils.clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1)
    nearest = Math.min(nearest, Math.hypot(x - a.x - t * dx, z - a.z - t * dz))
  }
  return nearest
}

function patch(x, z, kind) {
  const [a, b, c] = [[.071, .023, .089], [.053, .061, .043]][kind]
  const wave = Math.sin(x * a + z * b + kind * 2.3) + Math.sin(z * c - x * .037 + 1.7 + kind)
    + .6 * Math.sin((x - z * kind) * .19)
  return MathUtils.clamp((wave - (kind ? .9 : .4)) / 1.2, 0, 1)
}

function groundPicture(file) {
  const texture = createTexture({ file, repeat: 100 })
  texture.colorSpace = SRGBColorSpace
  texture.magFilter = LinearFilter
  texture.minFilter = LinearMipmapLinearFilter
  texture.anisotropy = 8
  return texture
}

/** Broad worn patches break up the repeated meadow without another ground mesh or draw. */
function groundCover(material) {
  material.map = groundPicture('terrain/meadow.jpg')
  const soil = groundPicture('terrain/dirt.jpg')
  material.onBeforeCompile = shader => {
    shader.uniforms.soilMap = { value: soil }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vGround;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGround = (modelMatrix * vec4(transformed, 1.)).xz;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vGround;\nuniform sampler2D soilMap;')
      .replace('#include <map_fragment>', `
        vec4 grass = texture2D(map, vMapUv);
        vec4 earth = texture2D(soilMap, vGround / 5.) * vec4(.82, .86, .9, 1.);
        float patches = sin(vGround.x * .19 + sin(vGround.y * .13)) * .3
          + cos(vGround.y * .23 - vGround.x * .11) * .25 + .5;
        diffuseColor *= mix(grass, earth, smoothstep(.35, .85, patches) * .65);`)
  }
  material.customProgramCacheKey = () => 'rajlovac-ground-cover'
  material.addEventListener('dispose', () => soil.dispose())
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

/** A flat strip `width` wide along `line`, `lift` above the ground, in `pieces` per stretch of the line. */
function strip(line, width, heightAt, color, { lift = .08, pieces = 12 } = {}) {
  const points = []
  for (let i = 1; i < line.length; i++)
    for (let j = i === 1 ? 0 : 1; j <= pieces; j++) {
      const t = j / pieces, a = line[i - 1], b = line[i]
      points.push({ x: MathUtils.lerp(a.x, b.x, t), z: MathUtils.lerp(a.z, b.z, t) })
    }
  const vertices = [], indices = []
  points.forEach((point, i) => {
    const next = points[Math.min(i + 1, points.length - 1)], previous = points[Math.max(i - 1, 0)]
    const dx = next.x - previous.x, dz = next.z - previous.z, length = Math.hypot(dx, dz)
    const side = { x: -dz / length * width / 2, z: dx / length * width / 2 }
    for (const sign of [-1, 1]) {
      const x = point.x + side.x * sign, z = point.z + side.z * sign
      vertices.push(x, (typeof lift === 'function' ? lift(x, z) : heightAt(x, z) + lift), z)
    }
    // wound so its face looks up
    if (i) indices.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2)
  })
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const mesh = new Mesh(geometry, new MeshLambertMaterial({ color }))
  mesh.receiveShadow = true
  return mesh
}

export async function createRajlovacTerrain() {
  const size = 900, segments = 72
  const ground = await createHillyTerrain({
    size, segments, factorX: 1.7, factorZ: 2.3, factorY: 18, aboveSea: .35,
    terrainColors: [0x9ca17c, 0x879174, 0x74836e, 0x69786f],
  })
  const { position } = ground.geometry.attributes
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), z = position.getZ(i), noise = position.getY(i)
    const hills = Math.max(MathUtils.smoothstep(x - railwayAt(z), 25, 220), MathUtils.smoothstep(-z, 170, 420))
    const nearRiver = Math.min(...rivers.map(line => distanceToLine(x, z, line)))
    const bank = 1 - MathUtils.smoothstep(nearRiver, riverHalfWidth * 2, riverHalfWidth * 4)
    const field = 1 - MathUtils.smoothstep(Math.max(Math.abs(x + 20) - 130, Math.abs(z) - 120), 0, 40)
    const plain = noise * .1 * (1 - Math.max(bank, field))
    position.setY(i, MathUtils.lerp(plain, 30 + noise * 1.2, hills * (1 - bank)))
  }
  position.needsUpdate = true
  ground.geometry.computeVertexNormals()
  ground.geometry.computeBoundingBox()
  ground.geometry.computeBoundingSphere()

  tintGroundCover(ground)
  groundCover(ground.material)
  const heightAt = heightSampler(ground.geometry, segments)
  const water = rivers.map(line => strip(line, riverHalfWidth * 2.4, heightAt, 0x34464f, { lift: .1, pieces: 3 }))
  const ways = [strip(railway, 5, heightAt, 0x4a4540, { pieces: 60 }), strip(road, 6, heightAt, 0x8a7f6c, { pieces: 60, lift: .06 })]
  return { ground, heightAt, features: [...water, ...ways] }
}
