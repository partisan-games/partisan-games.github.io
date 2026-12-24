/**
 * Cuts each polygon of an FBX mesh into triangles as three.js's FBXLoader does (`genFace`): flattened on the plane of
 * its Newell normal and cut by earcut. A fan from the first corner differs on concave polygons, and on a bent quad it
 * takes the other diagonal, so a script that rewrites the mesh as triangles changes what is drawn unless it cuts here.
 *
 * node --import ./tests/unit/setup/register.js scripts/fbx-triangles.mjs IN.json OUT.json
 * IN holds [polygon, ...], each a list of its corners' [x, y, z]; OUT gets for each polygon its triangles as corner indices.
 */
import { readFile, writeFile } from 'node:fs/promises'
import { ShapeUtils, Vector2, Vector3 } from 'three'

/** The corners of `polygon`, a list of Vector3, on the plane of its Newell normal, as the loader flattens them. */
function flattened(polygon) {
  const normal = new Vector3()
  polygon.forEach((current, i) => {
    const next = polygon[(i + 1) % polygon.length]
    normal.x += (current.y - next.y) * (current.z + next.z)
    normal.y += (current.z - next.z) * (current.x + next.x)
    normal.z += (current.x - next.x) * (current.y + next.y)
  })
  normal.normalize()
  const up = Math.abs(normal.z) > .5 ? new Vector3(0, 1, 0) : new Vector3(0, 0, 1)
  const tangent = up.cross(normal).normalize()
  const bitangent = normal.clone().cross(tangent).normalize()
  return polygon.map(corner => new Vector2(corner.dot(tangent), corner.dot(bitangent)))
}

const [input, output] = process.argv.slice(2)
const polygons = JSON.parse(await readFile(input, 'utf8'))
const triangles = polygons.map(corners => corners.length === 3 ? [[0, 1, 2]]
  : ShapeUtils.triangulateShape(flattened(corners.map(c => new Vector3(...c))), []))
await writeFile(output, JSON.stringify(triangles))
