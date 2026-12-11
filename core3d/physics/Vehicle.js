import * as THREE from 'three'

import Input from '/core/io/Input.js'
import { icons } from '/core/io/icons.js'
import { getSize } from '/core3d/helpers.js'
import { Ammo, createRigidBody, updateMeshTransform } from '/core3d/physics/index.js'
import ChaseCamera from '/core3d/actor/ChaseCamera.js'
import { suspensionLimit } from '/core3d/physics/suspension.js'

const FRONT_LEFT = 0
const FRONT_RIGHT = 1
const BACK_LEFT = 2
const BACK_RIGHT = 3

// one for every vehicle and frame: a new native transform each frame would never be freed
let chassisTransform

/**
 * How a vehicle steers: its front wheels turn at most `lock` radians standing, down to `fast` at `speed` km/h and over,
 * as a driver turns less the faster he goes; the arrows turn them `rate` times full lock a second, and they come back
 * straight `back` times as fast.
 */
const steering = { lock: .5, fast: .08, speed: 80, rate: 1.5, back: 3 }
/**
 * The tyres hold the road as `grip`, Bullet's friction slip, about the friction of a tyre on the ground, so a vehicle
 * turned too sharply slides before it rolls over; the sideways pull of the tyres acts `roll` of the way up from the
 * body's middle, as on a vehicle whose weight sits low.
 */
const tyres = { grip: 1, roll: .05 }

function createWheelMesh(radius, width) {
  const geometry = new THREE.CylinderGeometry(radius, radius, width, 24, 1)
  geometry.rotateZ(Math.PI / 2)
  const mesh = new THREE.Mesh(geometry, new THREE.MeshPhongMaterial({ color: 0x111111 }))
  return mesh
}

/**
 * A physics vehicle the player drives with the arrows. Space brakes it, unless it fires on Space (`attackKey`), as a
 * tank does; then it brakes only by driving back.
 */
export default class Vehicle {
  constructor({
    world,
    mesh,
    defaultRadius = .4,
    wheelMesh = createWheelMesh(defaultRadius, defaultRadius * .5),
    wheelFront = { x: 1.1, y: .4, z: 1.55 },
    wheelBack = { x: 1.1, y: .4, z: -1.8 },
    mass = 800,
    maxEngineForce = 2000,
    maxBreakingForce = maxEngineForce * .01,
    maxSpeed = 80,
    pos,
    quaternion,
    camera,
    attackKey,
  }) {
    this.mesh = mesh
    this.sounds = []
    this.audioForward = { x: 0, y: 0, z: 1 }
    this.wheelMesh = wheelMesh
    this.wheelFront = wheelFront
    this.wheelBack = wheelBack
    this.maxEngineForce = maxEngineForce
    this.maxBreakingForce = maxBreakingForce
    this.engineForce = 0
    this.breakingForce = 0
    this.maxSpeed = maxSpeed
    this.mass = mass
    this.input = new Input({ attackKey, ...attackKey && { buttonDict: { attack: icons.shoot } } })
    this.brakesOnSpace = attackKey !== 'Space'
    const { x, y, z } = getSize(mesh)
    this.width = x
    this.height = y
    this.depth = z

    if (pos) mesh.position.copy(pos)
    if (quaternion) mesh.quaternion.copy(quaternion)

    if (camera)
      this.chaseCamera = new ChaseCamera({ camera, mesh, offset: [0, this.height, -this.depth], lookAt: [0, this.height, this.depth], speed: 4 })

    // body
    this.world = world
    const { own } = world
    const shape = own(new Ammo.btBoxShape(own(new Ammo.btVector3(this.width * .5, this.height * .25, this.depth * .5))))
    this.body = createRigidBody({ own, mesh, mass, shape })
    world.addBody(this.body)

    // vehicle
    // this Ammo build cannot destroy a tuning (it has no __destroy__), so it is not owned; it is a few bytes per vehicle
    const tuning = new Ammo.btVehicleTuning()
    const rayCaster = own(new Ammo.btDefaultVehicleRaycaster(world.physicsWorld))
    this.vehicle = own(new Ammo.btRaycastVehicle(tuning, this.body, rayCaster))
    this.vehicle.setCoordinateSystem(0, 1, 2)
    world.addAction(this.vehicle)
    // the mesh, the wheels and the camera follow the body once the world has stepped
    this.stopFollowing = world.afterStep(dt => {
      this.updateMeshes()
      this.chaseCamera?.update(dt)
    })

    this.createWheels(tuning)
    this.addWheelMeshes(wheelMesh)

    this.vehicleSteering = 0
  }

  get speed() {
    return this.vehicle.getCurrentSpeedKmHour()
  }

  get isFlipped() {
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(this.mesh.quaternion)
    return up.y < 0.1
  }

  addWheelMeshes(wheelMesh) {
    this.wheelMeshes = []
    for (let i = 0; i < 4; i++) {
      const mesh = wheelMesh.clone()
      if (i === 0 || i === 3) mesh.quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI)
      this.wheelMeshes.push(mesh)
    }
  }

  createWheel(isFront, position, radius, tuning) {
    const suspensionStiffness = 20.0
    const suspensionDamping = 2.3
    const suspensionCompression = 4.4
    const suspensionRestLength = 0.6

    const { own } = this.world
    const wheelDirection = own(new Ammo.btVector3(0, -1, 0))
    const wheelAxle = own(new Ammo.btVector3(-1, 0, 0))

    const wheelInfo = this.vehicle.addWheel(
      position, wheelDirection, wheelAxle, suspensionRestLength,
      radius, tuning, isFront
    )

    wheelInfo.set_m_suspensionStiffness(suspensionStiffness)
    wheelInfo.set_m_wheelsDampingRelaxation(suspensionDamping)
    wheelInfo.set_m_wheelsDampingCompression(suspensionCompression)
    wheelInfo.set_m_frictionSlip(tyres.grip)
    wheelInfo.set_m_rollInfluence(tyres.roll)
    wheelInfo.set_m_maxSuspensionForce(suspensionLimit(this.mass))
  }

  createWheels(tuning) {
    const { y } = getSize(this.wheelMesh)
    const { wheelFront, wheelBack } = this
    const { own } = this.world
    const wheelRadiusFront = y * .5, wheelRadiusBack = y * .5

    this.createWheel(true, own(new Ammo.btVector3(wheelFront.x, wheelFront.y, wheelFront.z)), wheelRadiusFront, tuning)
    this.createWheel(true, own(new Ammo.btVector3(-wheelFront.x, wheelFront.y, wheelFront.z)), wheelRadiusFront, tuning)
    this.createWheel(false, own(new Ammo.btVector3(-wheelBack.x, wheelBack.y, wheelBack.z)), wheelRadiusBack, tuning)
    this.createWheel(false, own(new Ammo.btVector3(wheelBack.x, wheelBack.y, wheelBack.z)), wheelRadiusBack, tuning)
  }

  /**
   * Puts the meshes where the body is. The chassis comes from its motion state, which Bullet interpolates between its
   * fixed steps, as the wheels do; the bare world transform jumps a whole step at a time, so the tank seemed to stall.
   */
  updateMeshes() {
    const { vehicle, wheelMeshes } = this
    const n = vehicle.getNumWheels()
    for (let i = 0; i < n; i++) {
      vehicle.updateWheelTransform(i, true)
      updateMeshTransform(wheelMeshes[i], vehicle.getWheelTransformWS(i))
    }
    chassisTransform ??= new Ammo.btTransform()
    this.body.getMotionState().getWorldTransform(chassisTransform)
    updateMeshTransform(this.mesh, chassisTransform)
  }

  forward() {
    if (this.speed > this.maxSpeed) return
    this.engineForce = this.breakingForce = 0

    if (this.speed < -1)
      this.breakingForce = this.maxBreakingForce
    else
      this.engineForce = this.maxEngineForce
  }

  backward(multiplier = .5) {
    this.engineForce = this.breakingForce = 0
    if (this.speed > 1)
      this.breakingForce = this.maxBreakingForce
    else this.engineForce = -this.maxEngineForce * multiplier
  }

  break(multiplier = 1.5) {
    this.breakingForce = this.maxBreakingForce * multiplier
    this.engineForce = 0.0
  }

  /** Reads the arrows for the next `dt` seconds. */
  handleInput(dt) {
    const { input } = this
    if (input.up) this.forward()
    if (input.down) this.backward()

    const limit = THREE.MathUtils.lerp(steering.lock, steering.fast, Math.min(1, Math.abs(this.speed) / steering.speed))
    const wanted = input.left ? limit : input.right ? -limit : 0
    const turn = (wanted ? steering.rate : steering.back) * steering.lock * dt
    this.vehicleSteering += THREE.MathUtils.clamp(wanted - this.vehicleSteering, -turn, turn)

    if (this.brakesOnSpace && input.jump) this.break()
  }

  updatePhysics() {
    const { vehicle } = this
    vehicle.applyEngineForce(this.engineForce, BACK_LEFT)
    vehicle.applyEngineForce(this.engineForce, BACK_RIGHT)

    vehicle.setBrake(this.breakingForce / 2, FRONT_LEFT)
    vehicle.setBrake(this.breakingForce / 2, FRONT_RIGHT)
    vehicle.setBrake(this.breakingForce, BACK_LEFT)
    vehicle.setBrake(this.breakingForce, BACK_RIGHT)

    vehicle.setSteeringValue(this.vehicleSteering, FRONT_LEFT)
    vehicle.setSteeringValue(this.vehicleSteering, FRONT_RIGHT)
  }

  /** Reads the input and sets the forces for the next step of `dt` seconds; the meshes follow after the step. */
  update(dt) {
    this.break(.5)
    this.handleInput(dt)
    this.updatePhysics()
  }

  end() {
    this.stopFollowing()
    this.input.end()
  }
}
