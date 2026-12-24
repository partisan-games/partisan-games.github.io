import * as THREE from 'three'
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js'
import { getMesh } from '/core3d/helpers.js'
import { isHandheld } from '/config.js'

const textureLoader = new THREE.TextureLoader()

/**
 * A mark starts `opacity` dark and fades away over `fade` seconds; it is at most `longest` metres long, a longer step
 * being a jump that leaves none.
 */
export const trackMarks = { opacity: .4, fade: 13, longest: 2 }
const mobileTrackLimit = 120

/** Where the marks of the two rear wheels lie, in the body's frame, from the middle of each wheel. */
const offsets = [[3, [-.05, 0, .05]], [2, [.2, 0, .2]]]

const point = new THREE.Vector3(), step = new THREE.Vector3(), turn = new THREE.Euler(), size = new THREE.Vector3()

/**
 * The marks the wheels of one vehicle leave on the ground of `scene`: each lies along the way its wheel went since its
 * last one and fades by game time. They belong to the scene that makes them, and end with it.
 */
export default class TrackMarks {
  constructor({ scene }) {
    this.scene = scene
    this.material = new THREE.MeshPhongMaterial({ specular: 0x444444, map: textureLoader.load('/assets/images/car-track.webp'),
      shininess: 900, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4,
      opacity: trackMarks.opacity })
    this.marks = []
    this.last = new Map()
  }

  /** A mark under each rear wheel of the vehicle `mesh`, its `wheelMeshes` in the world, on the mesh of `ground`. */
  leave({ mesh, wheelMeshes, ground }) {
    const groundMesh = getMesh(ground)
    for (const [index, offset] of offsets) {
      const wheel = wheelMeshes[index]
      point.set(...offset).applyQuaternion(mesh.quaternion).add(wheel.position)
      point.y = Math.floor(point.y)
      const last = this.last.get(index) ?? point.clone()
      step.subVectors(point, last)
      this.last.set(index, point.clone())
      const length = step.length() > trackMarks.longest ? 0 : step.length()
      turn.set(0, -Math.atan2(step.z, step.x) - Math.PI / 2, 0)
      size.set(1, 1, length)
      const material = this.material.clone()
      const mark = new THREE.Mesh(new DecalGeometry(groundMesh, point, turn, size), material)
      this.marks.push({ mark, age: 0 })
      this.scene.add(mark)
      if (isHandheld && this.marks.length > mobileTrackLimit) this.dispose(this.marks.shift().mark)
    }
  }

  /** The marks fade `dt` seconds, and the faded ones are gone. */
  update(dt) {
    for (const entry of this.marks) {
      entry.age += dt
      entry.mark.material.opacity = trackMarks.opacity * Math.max(0, 1 - entry.age / trackMarks.fade)
    }
    const faded = this.marks.filter(({ age }) => age >= trackMarks.fade)
    faded.forEach(({ mark }) => this.dispose(mark))
    this.marks = this.marks.filter(({ age }) => age < trackMarks.fade)
  }

  dispose(mark) {
    this.scene.remove(mark)
    mark.geometry.dispose()
    mark.material.dispose()
  }

  end() {
    this.marks.forEach(({ mark }) => this.dispose(mark))
    this.marks = []
    this.material.map?.dispose()
    this.material.dispose()
  }
}
