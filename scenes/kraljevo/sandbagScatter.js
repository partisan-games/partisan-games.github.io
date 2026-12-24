import { DynamicDrawUsage, Float32BufferAttribute, InstancedMesh, MathUtils, MeshLambertMaterial, Object3D, Sphere, SphereGeometry, Vector3 } from 'three'

const duration = .48
const count = 4
const up = new Vector3(0, 1, 0)

/** Visual debris only. The strips of cover share the same bag geometry and material. */
export function sandbagScatter() {
  const geometry = new SphereGeometry(.5, 8, 4)
  const positions = geometry.getAttribute('position')
  const rounded = value => Math.sign(value) * .5 * (Math.abs(value) * 2) ** .65
  const colours = []
  for (let i = 0; i < positions.count; i++) {
    const y = positions.getY(i)
    positions.setXYZ(i, rounded(positions.getX(i)), rounded(y), rounded(positions.getZ(i)))
    const shade = Math.abs(y) < .05 ? .76 : y > 0 ? 1 : .85
    colours.push(shade, shade, shade)
  }
  geometry.setAttribute('color', new Float32BufferAttribute(colours, 3))
  geometry.computeVertexNormals()
  const material = new MeshLambertMaterial({ color: 0x80674c, vertexColors: true })
  const pose = new Object3D()

  return {
    start(bag, { point, x, z }) {
      const [wall] = bag.children
      const { width, height, depth } = bag.geometry.parameters
      bag.position.y = Math.max(0, bag.position.y - height / 2)
      bag.rotation.set(0, bag.rotation.y, 0)
      wall.position.y = 0
      const initialScale = wall.scale.clone()
      const contact = bag.worldToLocal(new Vector3(point.x, point.y, point.z))
      const origin = MathUtils.clamp(contact.x, -width / 2, width / 2) * .35
      const push = new Vector3(x, 0, z).applyAxisAngle(up, -bag.rotation.y).normalize()
      const strength = MathUtils.clamp(Math.hypot(x, z) / 160, .28, 1.4)
      const pieces = new InstancedMesh(geometry, material, count)
      pieces.name = 'Scattered sandbags'
      pieces.instanceMatrix.setUsage(DynamicDrawUsage)
      pieces.boundingSphere = new Sphere(new Vector3(0, .5, 0), width / 2 + depth * 1.6 + .4)
      pieces.castShadow = true
      pieces.receiveShadow = true
      bag.add(pieces)
      let elapsed = 0
      const advance = dt => {
        elapsed += dt
        const t = Math.min(elapsed / duration, 1)
        const slide = 1 - (1 - t) ** 2
        wall.scale.set(initialScale.x * (1 - .44 * slide), initialScale.y * (1 - .81 * slide), initialScale.z)
        for (let i = 0; i < count; i++) {
          const side = i % 2 ? 1 : -1
          const outside = i >= 2
          const travel = depth * (outside ? .62 : 1.1) * strength * slide
          pose.position.set(origin + side * width * (.12 + (outside ? .37 : .22) * slide) + push.x * travel,
            MathUtils.lerp(height * (outside ? .72 : .55), .12, t * t) + .68 * strength * t * (1 - t),
            push.z * travel)
          pose.rotation.set(side * (outside ? .75 : .4) * Math.sin(Math.PI * t),
            side * (outside ? .63 : 1.02) * slide * strength, side * .4 * Math.sin(Math.PI * t))
          pose.scale.set(outside ? .69 : .61, .24, .38)
          pose.updateMatrix()
          pieces.setMatrixAt(i, pose.matrix)
        }
        pieces.instanceMatrix.needsUpdate = true
        return t === 1
      }
      advance(0)
      return advance
    },
    dispose() {
      geometry.dispose()
      material.dispose()
    },
  }
}
