/** Refit the TK3's front belt runs to its fenders. Write a Draco donor for glb-panzer-iv-h-tracks.py --apply. */
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { draco } from '@gltf-transform/functions'
import draco3d from 'draco3dgltf'

// Model-space profile measured under the front fender. Negative z is toward the nose.
const fender = [[-23.2, 9.2], [-22.6, 9.8], [-22, 10.18], [-21.25, 10.72], [-21, 10.8],
  [-20.5, 10.99], [-20, 11.29], [-19, 11.67], [-18, 11.77], [-12, 11.80], [-9, 11.84], [-7, 12.1]]

function heightAt(profile, z) {
  const index = profile.findIndex(([along]) => along > z)
  if (index < 0) return profile.at(-1)[1]
  if (!index) return profile[0][1]
  const [a, low] = profile[index - 1], [b, high] = profile[index]
  return low + (high - low) * (z - a) / (b - a)
}

function upperBelt(points) {
  const heights = new Map()
  for (const [, y, z] of points) heights.set(z, Math.max(y, heights.get(z) ?? -Infinity))
  const profile = []
  for (const [z, y] of [...heights].sort(([a], [b]) => a - b)) {
    while (profile.length >= 2) {
      const [a, low] = profile.at(-2), [b, high] = profile.at(-1)
      if ((high - low) * (z - b) > (y - high) * (b - a)) break
      profile.pop()
    }
    profile.push([z, y])
  }
  return profile
}

function smooth(value) {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

function fit(node) {
  const [part] = node.getMesh().listPrimitives()
  const positions = part.getAttribute('POSITION').getArray()
  const normals = part.getAttribute('NORMAL').getArray()
  const uv = part.getAttribute('TEXCOORD_0').getArray()
  const points = Array.from({ length: positions.length / 3 }, (_, i) => positions.slice(i * 3, i * 3 + 3))
  const profile = upperBelt(points)
  const across = points.map(([x]) => Math.abs(x))
  const inner = Math.min(...across), outer = Math.max(...across)

  function fitPoint(x, y, z) {
    const top = heightAt(profile, z)
    const upper = smooth((y - 6) / (top - 6.6))
    const drop = Math.max(0, top - heightAt(fender, z)) * upper * smooth((-7 - z) / 2)
    // Ease the inside edge away from the glacis while its outer edge stays over the running gear.
    const inset = Math.max(0, 12.74 - inner) * (outer - Math.abs(x)) / (outer - inner)
    return [x + Math.sign(x) * inset * upper * smooth((-11 - z) / 6), y - drop, z]
  }

  const outline = new Map()
  for (const [i, [x, y, z]] of points.entries()) {
    const offset = i * 3
    const radius = Math.hypot(y - 6, z)
    const fitted = fitPoint(x, y, z)
    const u = uv[i * 2]
    if (!outline.has(u) || outline.get(u).radius < radius) outline.set(u, { fitted, radius })
    positions.set(fitted, offset)

    // The inverse transpose of the local deformation keeps the rounded tread normals.
    const step = .001
    const nx = normals[offset] * step / (fitPoint(x + step, y, z)[0] - fitted[0])
    const [yx, yy] = fitPoint(x, y + step, z)
    const ny = (normals[offset + 1] * step - nx * (yx - fitted[0])) / (yy - fitted[1])
    const [zx, zy] = fitPoint(x, y, z + step)
    const nz = normals[offset + 2] - (nx * (zx - fitted[0]) + ny * (zy - fitted[1])) / step
    const length = Math.hypot(nx, ny, nz)
    normals.set([nx / length, ny / length, nz / length], offset)
  }

  let previous, run = 0
  const distances = new Map()
  for (const [u, { fitted }] of [...outline].sort(([a], [b]) => a - b)) {
    if (previous) run += Math.hypot(fitted[1] - previous[1], fitted[2] - previous[2])
    distances.set(u, run)
    previous = fitted
  }
  const pitch = run / 80
  for (let i = 0; i < uv.length; i += 2) uv[i] = distances.get(uv[i]) / pitch
  node.getExtras().linkPitch = pitch
}

const [source, output] = process.argv.slice(2)
if (!source || !output || source === output) throw new Error('Use an existing TK3 model and a separate output GLB.')
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'draco3d.encoder': await draco3d.createEncoderModule(),
})
const document = await io.read(source)
const root = document.getRoot()
for (const name of ['track-left', 'track-right']) fit(root.listNodes().find(node => node.getName() === name))
root.listExtensionsUsed().find(extension => extension.extensionName === 'KHR_draco_mesh_compression').dispose()
await document.transform(draco({ quantizePosition: 16, quantizeTexcoord: 16, quantizeNormal: 12,
  quantizeColor: 10, quantizeGeneric: 16 }))
await io.write(output, document)
