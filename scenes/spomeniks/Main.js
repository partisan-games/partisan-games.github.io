import Scene3D from '/core/Scene3D.js'
import { createSun } from '/core3d/light.js'
import { loadModel } from '/core3d/loaders.js'
import { terrainFromModel } from '/core3d/terrain/heightmap.js'
import { createFlag } from '/core3d/geometry/index.js'
import { wave } from '/core3d/ground.js'
import { description as partisan, models as partisanModels } from '/core3d/actor/derived/ww2/Partisan.js'
import leadCharacter from '/core3d/actor/characters/leadCharacter.js'
import worldQueries from '/core3d/actor/characters/worldQueries.js'
import { icons } from '/core/io/icons.js'
import { thirdPersonControls } from '/ui/Controls.js'
import { requestModels } from '/core3d/assets/models.js'
import { spomenici } from '/core3d/actor/buildings/Spomenik.js'

export default class SpomeniciScene extends Scene3D {
  constructor() {
    super({ controlKeys: thirdPersonControls })
  }

  async init() {
    await requestModels([...partisanModels])
    this.addMesh(createSun({ intensity: 2 * Math.PI }))

    const terrain = await terrainFromModel({ file: 'nature/yu-crop-terrain/model.glb', heightmap: 'yu-crop.png', snow: false })

    const [kosmaj, kosovskaMitrovica, podgaric, kadinjaca, ilirskaBistrica] = await Promise.all(
      ['kosmaj', 'kosovska-mitrovica', 'podgaric', 'kadinjaca', 'ilirska-bistrica'].map(kind => loadModel(spomenici[kind].model)))

    kosovskaMitrovica.position.set(-50, 6, -100)
    kosovskaMitrovica.rotateY(-Math.PI * .125)

    podgaric.position.set(40, 10, -40)
    podgaric.rotateY(Math.PI * .75)

    kosmaj.position.set(-46, 14.2, -20)
    kadinjaca.position.set(0, 11, -4)
    ilirskaBistrica.position.set(40, 10.6, 20)

    this.camera.position.y = 20

    const redFlag = createFlag({ file: 'prva-proleterska.jpg' })
    redFlag.position.set(-1.5, 11.2, 0)
    this.redCanvas = redFlag.getObjectByName('canvas')

    const yuFlag = createFlag({ file: 'sfrj.png' })
    yuFlag.position.set(1.5, 11, 0)
    this.yuCanvas = yuFlag.getObjectByName('canvas')

    const solids = [terrain, redFlag, yuFlag, kadinjaca, kosmaj, kosovskaMitrovica, podgaric, ilirskaBistrica]
    const world = worldQueries(solids)
    // the partisan walks .7 m above the heightmap, as he always has
    const groundAt = (x, z, y) => world.groundAt(x, z, y) + .7
    this.addMesh(...solids)
    // born on the ground, as the body looks for it down from where it stands
    leadCharacter(this, partisan, { z: 2, y: groundAt(0, 2), ...world, groundAt,
      input: { buttonDict: { attack: icons.shoot, jump: '' } }, view: { height: 1.6 } })
  }

  update(delta, time) {
    super.update(delta, time)
    if (!this.redCanvas) return

    wave({ geometry: this.redCanvas.geometry, time: time * 2, amplitude: 2.5, frequency: 2 })
    wave({ geometry: this.yuCanvas.geometry, time: time * 2, amplitude: 2.5, frequency: 2 })
  }
}
