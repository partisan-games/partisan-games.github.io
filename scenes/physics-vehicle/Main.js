import * as THREE from 'three'
import Scene3D from '/core/Scene3D.js'
import { createSun } from '/core3d/light.js'
import PhysicsWorld from '/core3d/physics/PhysicsWorld.js'
import { getHeightData } from '/core3d/terrain/heightmap.js'
import { ammoReady, createTerrain } from '/core3d/physics/index.js'
import { heightColors, desertPlanetColors } from '/core3d/ground.js'
import { loadModel } from '/core3d/loaders.js'
import { createSphere, createTremplin } from '/core3d/geometry/index.js'
import Kubelwagen, { models as carModels } from '/core3d/physics/Kubelwagen.js'
import { requestModels } from '/core3d/assets/models.js'
import { keys } from '/core/io/keys.js'
import { baseControls } from '/ui/Controls.js'
import { uiTexts } from '/ui/texts.js'

const { randFloatSpread } = THREE.MathUtils

export default class PhysicsVehicleScene extends Scene3D {
  constructor() {
    super({
      controlKeys: { ...baseControls, [keys.jump.label]: uiTexts.controls.brake },
    })
  }

  async init() {
    await Promise.all([requestModels([...carModels]), ammoReady])
    this.physics = new PhysicsWorld({ scene: this.scene })
    this.session.scope.add(() => this.physics.dispose())

    this.addMesh(createSun({ planetColor: 0xB0E0E6 }))

    const { data, width, depth } = await getHeightData('/assets/images/heightmaps/wiki.png', 5)
    const terrain = await createTerrain({ data, width, depth, minHeight: -2, maxHeight: 16, own: this.physics.own })
    // drawn from its simplified model, at most 8 cm off the full heightfield the wheels roll on
    const drawn = await loadModel({ file: 'nature/wiki-terrain/model.glb', scale: 1, castShadow: false })
    terrain.geometry.dispose()
    terrain.geometry = drawn.getObjectByProperty('isMesh', true).geometry
    await heightColors({ geometry: terrain.geometry, minY: -2, maxY: 16, terrainColors: desertPlanetColors })
    this.physics.add(terrain)

    const tremplin = createTremplin({ color: 0xfffacd })
    tremplin.position.set(-10, -4.5, 20)
    this.physics.add(tremplin, 0)

    for (let i = 0; i < 5; i++) {
      const ball = createSphere({ color: 0xfffacd })
      ball.position.set(randFloatSpread(40), 0, randFloatSpread(40))
      this.physics.add(ball, 800)
    }

    this.vehicle = new Kubelwagen({ camera: this.camera, world: this.physics })
    this.audioPlayer = () => this.vehicle
    this.add(this.vehicle)
    this.addMesh(...this.vehicle.wheelMeshes)
  }

  update(dt, t) {
    super.update(dt, t)
    this.physics?.update(dt)

    if (this.vehicle.isFlipped) this.defeat()
  }
}
