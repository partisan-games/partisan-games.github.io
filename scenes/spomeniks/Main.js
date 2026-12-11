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
import { healthBar } from '/ui/components.js'
import { requestModels } from '/core3d/assets/models.js'
import { spomenici } from '/core3d/actor/buildings/Spomenik.js'
import { texts } from '/scenes/texts.js'
import { path, plateau, signpost } from './museum.js'

/** Where the visitor comes in, between the monuments of the west and those of the east, under the flags. */
const entrance = [7, 7]

/** The walk through the museum, from the north-west of the land to its south-east, a path between each two. */
const route = ['ilirska-bistrica', 'podgaric', 'entrance', 'kosmaj', 'kadinjaca', 'kosovska-mitrovica']
const placeOf = stop => stop === 'entrance' ? entrance : spomenici[stop].place

/** How each monument turns to its visitors. */
const turns = { 'kosovska-mitrovica': -Math.PI * .125, podgaric: Math.PI * .75 }

export default class SpomeniciScene extends Scene3D {
  constructor() {
    super({ controlKeys: thirdPersonControls })
  }

  async init() {
    await requestModels([...partisanModels])
    this.addMesh(createSun({ intensity: 2 * Math.PI }))

    const terrain = await terrainFromModel({ file: 'nature/yu-crop-light-terrain/model.glb', heightmap: 'yu-crop.png', snow: false })
    const { groundAt: terrainAt } = worldQueries([terrain])

    const kinds = Object.keys(spomenici)
    const monuments = await Promise.all(kinds.map(kind => loadModel(spomenici[kind].model)))
    monuments.forEach((monument, i) => {
      const [x, z] = spomenici[kinds[i]].place
      monument.position.set(x, terrainAt(x, z), z)
      monument.rotateY(turns[kinds[i]] ?? 0)
    })

    const ways = route.slice(1).map((stop, i) => [route[i], stop])
    this.addMesh(...route.map(stop => plateau(placeOf(stop), terrainAt)),
      ...ways.map(([from, to]) => path(placeOf(from), placeOf(to), terrainAt)),
      ...ways.flatMap(([from, to]) => [
        signpost(texts.spomenici.places[to], placeOf(from), placeOf(to), terrainAt),
        signpost(texts.spomenici.places[from], placeOf(to), placeOf(from), terrainAt),
      ]))

    const [x, z] = entrance
    const redFlag = createFlag({ file: 'prva-proleterska.jpg' })
    redFlag.position.set(x - 1.5, terrainAt(x - 1.5, z), z)
    this.redCanvas = redFlag.getObjectByName('canvas')

    const yuFlag = createFlag({ file: 'sfrj.png' })
    yuFlag.position.set(x + 1.5, terrainAt(x + 1.5, z), z)
    this.yuCanvas = yuFlag.getObjectByName('canvas')

    this.camera.position.y = 20

    const solids = [terrain, redFlag, yuFlag, ...monuments]
    const world = worldQueries(solids)
    // the partisan walks .7 m above the heightmap, as he always has
    const groundAt = (x, z, y) => world.groundAt(x, z, y) + .7
    this.addMesh(...solids)
    // born on the ground, as the body looks for it down from where it stands
    this.player = leadCharacter(this, partisan, { x, z: z + 2, y: groundAt(x, z + 2), ...world, groundAt,
      input: { buttonDict: { attack: icons.shoot, jump: '' } }, view: { height: 1.6 } }).body
  }

  update(delta, time) {
    super.update(delta, time)
    if (!this.redCanvas) return

    wave({ geometry: this.redCanvas.geometry, time: time * 2, amplitude: 2.5, frequency: 2 })
    wave({ geometry: this.yuCanvas.geometry, time: time * 2, amplitude: 2.5, frequency: 2 })
  }

  sceneUI() {
    const { health } = this.player
    return healthBar(health.current / health.maximum, 'top-right')
  }
}
