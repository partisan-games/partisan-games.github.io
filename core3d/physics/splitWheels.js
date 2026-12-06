import * as THREE from 'three'

/** A car model's road wheels, by name, which turn and spring under it; a spare stays on the body. */
const roadWheels = { frontLeft: 'Wheel_FL', frontRight: 'Wheel_FR', backLeft: 'Wheel_BL', backRight: 'Wheel_BR' }
/** How far above a wheel's middle its suspension holds the body, in metres, so it rests where the model shows it. */
const springTop = .48

/**
 * The car as physics drives it, from a `car` whose road wheels are parts of their own: its body without them, its
 * middle at its origin; one wheel, its middle at its own origin, which the physics copies for all four; and where
 * the front and back left wheels hang from the body, `x` aside, `y` up and `z` ahead (+z), the right ones mirrored.
 */
export default function splitWheels(car) {
  car.updateMatrixWorld(true)
  const wheels = Object.values(roadWheels).map(name => car.getObjectByName(name))
  const middle = new THREE.Box3().setFromObject(car).getCenter(new THREE.Vector3())
  const at = wheel => new THREE.Box3().setFromObject(wheel).getCenter(new THREE.Vector3()).sub(middle)
  const [front, , back] = wheels.map(at)
  const [template] = wheels
  const wheel = new THREE.Mesh(template.geometry.clone().applyMatrix4(template.matrixWorld), template.material)
  wheel.geometry.translate(-front.x - middle.x, -front.y - middle.y, -front.z - middle.z)
  for (const part of wheels) part.removeFromParent()
  car.position.sub(middle)
  const body = new THREE.Group().add(car)
  const hang = ({ x, y, z }) => ({ x: Math.abs(x), y: y + springTop, z })
  return { body, wheel, wheelFront: hang(front), wheelBack: hang(back) }
}
