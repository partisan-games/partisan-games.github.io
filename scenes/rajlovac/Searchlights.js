import { Line3, SpotLight, Vector3 } from 'three'

/** How near a shot must pass a searchlight's lamp to break it, in metres: the lamp with its housing. */
const lampRadius = .7

/** A tower's lamp turned to where its beam falls, glowing while the beam burns; the tower stands unturned. */
function turnHousing({ light, housing }) {
  if (!housing) return
  const on = light.visible && light.intensity > 0
  housing.lenses.forEach(lens => {
    lens.emissiveIntensity = on ? 1 : 0
  })
  if (!on) return
  const { position, target } = light
  const dx = target.position.x - position.x, dz = target.position.z - position.z
  housing.aims.forEach(aim => aim.rotation.set(Math.atan2(position.y - target.position.y, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0, 'YXZ'))
}

/**
 * The searchlights of the field, dark until the alarm, then each swinging its beam over to where the last shot came
 * from; a shot that passes a lamp breaks it, as Todorović's men broke two.
 */
export default class Searchlights {
  constructor(scene) {
    this.scene = scene
    this.all = []
  }

  /**
   * A searchlight `height` metres over `x`, `z`; `phase` keeps its sweep out of step with another's. On a watchtower its
   * lamp `housing`, the Crveni krst tower's (owner), turns after the beam and glows while it burns.
   */
  add({ x, z }, height, phase, housing = null) {
    const light = new SpotLight(0xffe6c3, 0, 135, Math.PI / 8, .7, 2)
    light.position.set(x, height, z)
    light.castShadow = false
    this.scene.add(light, light.target)
    this.all.push({ light, phase, aim: { x: x - 60, z }, broken: false, housing })
  }

  /** A shot, `strike` `{ from, to }`, breaks every lamp it passes. */
  breakOn({ from, to }) {
    const line = new Line3(new Vector3(from.x, from.y, from.z), new Vector3(to.x, to.y, to.z))
    const nearest = new Vector3()
    for (const searchlight of this.all) {
      const { light } = searchlight
      if (searchlight.broken || line.closestPointToPoint(light.position, true, nearest).distanceTo(light.position) > lampRadius) continue
      searchlight.broken = true
      light.intensity = 0
      light.visible = false
      turnHousing(searchlight)
    }
  }

  /** Whether `body` stands in the beam of a searchlight that burns. */
  lights(body) {
    const offset = new Vector3(), direction = new Vector3()
    return this.all.some(({ light, broken }) => {
      if (broken || !light.intensity) return false
      offset.set(body.x, body.y ?? 1, body.z).sub(light.position)
      direction.copy(light.target.position).sub(light.position).normalize()
      return offset.length() < light.distance && direction.dot(offset.normalize()) >= Math.cos(light.angle)
    })
  }

  /** Each man swings his beam over to `shot`, where the last shot came from, searching around it by hand. */
  sweep(now, dt, shot) {
    for (const searchlight of this.all) {
      if (searchlight.broken) continue
      const { light, phase, aim } = searchlight
      const goal = shot ?? { x: light.position.x - 60, z: light.position.z }
      const step = Math.min(1, dt * .8)
      aim.x += (goal.x - aim.x) * step
      aim.z += (goal.z - aim.z) * step
      const search = 8 + 6 * Math.sin(now * .37 + phase)
      light.target.position.set(aim.x + Math.cos(now * .6 + phase) * search, 0, aim.z + Math.sin(now * .45 + phase) * search)
      light.intensity = 2400
      turnHousing(searchlight)
    }
  }
}
