import assert from 'node:assert/strict'
import test, { before, mock } from 'node:test'
import { createPageElements } from '../helpers/dom.js'

/** The side of every picture here, in pixels, and of its version for a phone. */
const size = 4000, phoneSize = size / 2
const isPhone = image => image.src?.includes('-phone.webp')
/** A loaded picture. */
class Picture extends EventTarget {
  complete = true
  get naturalWidth() {
    return isPhone(this) ? phoneSize : size
  }

  get naturalHeight() {
    return this.naturalWidth
  }
}

const draws = []
const ctx = new Proxy({ drawImage: (...args) => draws.push(args) }, { get: (target, name) => target[name] ?? (() => {}), set: () => true })
/** Every picture has a version for a phone. */
const entries = new Proxy({}, { get: (_, path) => ({ width: size, height: size,
  variants: [{ path: path.replace('.webp', '-phone.webp'), width: phoneSize, height: phoneSize }] }) })

const bodies = '/core/gameplay/bodies/', actor = '/core/actor/'
/** Each view as a game makes it with its `camera`, small on the screen. */
let views

before(async() => {
  createPageElements()
  globalThis.Image = Picture
  mock.method(HTMLCanvasElement.prototype, 'getContext', () => ctx)
  const { sideProjection, topProjection } = await import('/core/actor/projection.js')
  const { default: GameClock } = await import('/core/runtime/GameClock.js')
  const projection = sideProjection({ pxPerMeter: 10, groundY: 300 })
  const place = { x: 10, y: 2, clock: new GameClock(), random: () => 0 }
  const street = { x: 0, feet: 300, pixelsPerMeter: 10, direction: 1 }
  const view = async(bodyPath, viewPath, kind, options = {}) => {
    const { default: Body } = await import(bodies + bodyPath)
    const { default: View } = await import(actor + viewPath)
    return camera => new View(new Body({ ...place, ...kind && { kind } }), { projection, camera, ...options })
  }
  const { vehicleKinds } = await import('/core/gameplay/bodies/vehicles/Vehicle.js')
  const { gunCarrierKinds } = await import('/core/gameplay/bodies/vehicles/GunCarrier.js')
  const { gunCarrierPictures } = await import('/core/actor/vehicles/GunCarrierSprite.js')
  const { roadVehicleKinds } = await import('/core/gameplay/bodies/vehicles/RoadVehicle.js')
  const { bunkerKinds } = await import('/core/gameplay/bodies/artillery/Bunker.js')
  const { default: spriteArt } = await import('/core/actor/soldiers/spriteArt.js')
  const { somuaTank } = await import('/core/actor/vehicles/tankLooks.js')
  const { default: CrossingTank } = await import('/core/actor/vehicles/CrossingTank.js')
  const { default: ReliefTank } = await import('/core/actor/vehicles/ReliefTank.js')
  const { default: WaterSplash } = await import('/core/actor/effects/WaterSplash.js')
  const somua = await view('vehicles/Tank.js', 'vehicles/TankSprite.js', somuaTank.kind, somuaTank)
  const planeAbove = await view('aircraft/AttackPlane.js', 'aircraft/AttackPlaneSprite.js', null,
    { src: 'game-ready/avioni/he111-top.webp', projection: topProjection({ pxPerMeter: 10 }) })
  views = {
    truck: await view('vehicles/Vehicle.js', 'vehicles/VehicleSprite.js', vehicleKinds.truck, { art: spriteArt['opel-blitz'], facing: -1 }),
    motorcycle: await view('vehicles/GunCarrier.js', 'vehicles/GunCarrierSprite.js', gunCarrierKinds.motorcycle,
      { picture: gunCarrierPictures.motorcycle }),
    marder: await view('vehicles/RoadVehicle.js', 'vehicles/RoadVehicleSprite.js', roadVehicleKinds['marder-ii'], { id: 'marder-ii' }),
    tankBarrel: camera => somua(camera).barrel,
    flak: await view('artillery/Flak.js', 'artillery/FlakSprite.js'),
    antiTankGun: await view('artillery/AntiTankGun.js', 'artillery/AntiTankGunSprite.js'),
    potez: await view('aircraft/Potez.js', 'aircraft/PotezSprite.js'),
    bunker: await view('artillery/Bunker.js', 'artillery/BunkerSprite.js', bunkerKinds.house, { kind: 'house' }),
    planeAbove,
    crossingTank: camera => new CrossingTank({ ...street, camera }),
    reliefTank: camera => new ReliefTank({ ...street, camera }),
    splash: ({ gameAssets }) => {
      const splash = new WaterSplash({ width: 60, gameAssets })
      splash.start(100, 100)
      return splash
    },
  }
})

test('guns, vehicles, crews and planes draw the same place from a smaller picture on a phone', () => {
  const drawn = (create, gameAssets) => {
    draws.length = 0
    create({ cameraX: 0, cameraY: 0, width: 800, height: 400, gameAssets }).render(ctx)
    return [...draws]
  }
  // a crop in the pixels of the smaller picture, back in those of the original
  const places = calls => calls.map(([image, ...args]) =>
    args.map((number, i) => isPhone(image) && args.length === 8 && i < 4 ? number * size / phoneSize : number))
  for (const [name, create] of Object.entries(views)) {
    const original = drawn(create), smaller = drawn(create, { entries })
    assert(smaller.some(([image]) => isPhone(image)), `${name} draws a smaller picture`)
    assert.deepEqual(places(smaller), places(original), `${name} is drawn the same`)
  }
})
