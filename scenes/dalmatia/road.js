import * as THREE from 'three'

/**
 * The road over the karst, in metres: `width` wide, its grade nowhere steeper than `grade` (5°, about half what the weakest
 * car, the Panhard of 105 hp and 8.2 t, climbs), passing `beside` a landmark wide of a boulder's loose stones, near a
 * tree, and setting out `downhill` for its first metres (owner). Its line is carved into the land by terrain.js.
 */
export const road = { width: 5, grade: Math.tan(5 * Math.PI / 180), beside: { rock: 6, tree: 4 }, downhill: 40 }

/** How high above the drawn ground the ruts lie, so that the terrain's large triangles do not show through them. */
const lift = .08
/**
 * The ruts the wheels wore into the karst, a field track's and not a laid road's (owner): `apart` metres from the
 * road's middle on either side, about `wide`, worn `deep` at most, their pattern repeating every `metres`.
 */
const ruts = { apart: .95, wide: .29, deep: .48, metres: 8 }

/** Two soft, patchy ruts of darker earth on clear ground, across the road's width and `ruts.metres` along it. */
function rutsTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 256
  const context = canvas.getContext('2d')
  const image = context.createImageData(canvas.width, canvas.height)
  // waves whose whole periods fit the picture, so that its repeats meet without a seam
  const wave = (y, times) => Math.sin(y / canvas.height * Math.PI * 2 * times)
  for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
    const metres = ((x + .5) / canvas.width - .5) * road.width
    const rut = Math.max(...[-ruts.apart, ruts.apart].map(at => Math.exp(-(((metres - at) / ruts.wide) ** 2))))
    const worn = .65 + .2 * wave(y, 3) + .15 * wave(y + x * 2, 11)
    const i = (y * canvas.width + x) * 4
    image.data.set([76, 73, 62, 255 * ruts.deep * rut * worn * (.8 + .2 * Math.random())], i)
  }
  context.putImageData(image, 0, 0)
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapT = THREE.RepeatWrapping
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

/**
 * The road's line on the ground, of the `route`: from the start, beside each landmark on the right of the way past it,
 * to the staff; `stops` its points in order, the start first.
 */
export function roadCurve({ start, landmarks, staff }) {
  const stops = [start, ...landmarks, staff]
  const points = stops.map((stop, i) => {
    if (!stop.kind) return new THREE.Vector3(stop.x, 0, stop.z)
    const before = stops[i - 1], after = stops[i + 1]
    const dx = after.x - before.x, dz = after.z - before.z, length = Math.hypot(dx, dz)
    const aside = stop.kind === 'rock' ? road.beside.rock : road.beside.tree
    return new THREE.Vector3(stop.x - dz / length * aside, 0, stop.z + dx / length * aside)
  })
  return new THREE.CatmullRomCurve3(points, false, 'centripetal')
}

/** The place on `curve` halfway between its `from`th and `to`th points, and the way the road runs there. */
export function midway(curve, from, to) {
  const t = (from + to) / 2 / (curve.points.length - 1)
  return { at: curve.getPoint(t), along: curve.getTangent(t) }
}

/** The road's wheel ruts laid along `curve` over the ground `groundAt` gives. */
export function roadMesh(curve, groundAt) {
  const rows = Math.ceil(curve.getLength()), across = [-1, -.5, 0, .5, 1]
  const position = [], uv = [], index = []
  for (let row = 0; row <= rows; row++) {
    const u = row / rows, at = curve.getPointAt(u), along = curve.getTangentAt(u)
    for (const [column, side] of across.entries()) {
      const x = at.x - along.z * side * road.width / 2, z = at.z + along.x * side * road.width / 2
      position.push(x, groundAt(x, z) + lift, z)
      uv.push(column / (across.length - 1), row / rows * curve.getLength() / ruts.metres)
      if (row && column) {
        const a = (row - 1) * across.length + column - 1, b = a + 1, c = a + across.length, d = c + 1
        index.push(a, b, c, b, d, c)
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  const material = new THREE.MeshLambertMaterial({ map: rutsTexture(), transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.receiveShadow = true
  return mesh
}
