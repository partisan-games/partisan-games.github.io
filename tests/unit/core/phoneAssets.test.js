import assert from 'node:assert/strict'
import test from 'node:test'
import { assetUrl, assetVariant, gameAssetContext } from '/core/io/phoneAssets.js'
import { createPageElements } from '../helpers/dom.js'

const path = '/assets/images/example.webp'
const manifest = Promise.resolve({
  [path]: { width: 1536, height: 1024, variants: [
    { path: '/assets/images/example-512-phone.webp', width: 512, height: 341 },
    { path: '/assets/images/example-1024-phone.webp', width: 1024, height: 683 },
  ] },
})

test('a game selects the smallest suitable phone asset and preserves URL parameters', async() => {
  const phone = await gameAssetContext({ handheld: true, width: 640, height: 360, manifest })
  const upright = await gameAssetContext({ handheld: true, width: 360, height: 640, manifest })
  const tablet = await gameAssetContext({ handheld: true, width: 1024, height: 768, manifest })
  const fit = context => ({ width: context.width, height: context.height, minScale: .8 })

  assert.equal(assetUrl(path + '?v=1#art', phone, fit(phone)), '/assets/images/example-512-phone.webp?v=1#art')
  assert.equal(assetUrl(path, upright, fit(upright)), '/assets/images/example-512-phone.webp')
  assert.equal(assetUrl(path, tablet, fit(tablet)), '/assets/images/example-1024-phone.webp')
  assert.equal(assetVariant(path, phone, fit(phone)).sourceWidth, 1536)
  assert.equal(assetUrl(path, phone, { width: 1920 }), path)
  assert.equal(assetUrl('/assets/images/other.webp', phone, fit(phone)), '/assets/images/other.webp')
  assert.equal(assetUrl(path, phone), path)
})

test('desktop, calls outside a game and a missing manifest use the original asset', async() => {
  const size = { width: 320 }
  const desktop = await gameAssetContext({ handheld: false, manifest })
  const unavailable = await gameAssetContext({ handheld: true, manifest: Promise.reject(new Error('offline')) })

  assert.equal(assetUrl(path, desktop, size), path)
  assert.equal(assetUrl(path, desktop, null), path)
  assert.equal(assetUrl(path, undefined, size), path)
  assert.equal(assetUrl(path, unavailable, size), path)
})

test('half-size atlas sheets crop the same body and attachment in the same place', async() => {
  createPageElements()
  const { default: ActorAtlas } = await import('/core/actor/sprites/ActorAtlas.js')
  const path = '/assets/images/body.webp', part = '/assets/images/part.webp'
  const entry = path => ({ width: 200, height: 100, variants: [{ path, width: 100, height: 50 }] })
  const gameAssets = { entries: { [path]: entry('/assets/images/body-phone.webp'), [part]: entry('/assets/images/part-phone.webp') } }
  const art = { src: 'body.webp', width: 100, height: 100, bounds: [10, 20, 90, 95],
    clips: { idle: { row: 0, ms: [100, 100], loop: true } },
    layers: [{ image: 'assets/images/part.webp', frame: [100, 100], frames: 2, anchor: [15, 15], mount: [45, 50], seconds: .2 }] }
  const draw = options => {
    const atlas = new ActorAtlas(art, options)
    for (const clip of [atlas, ...atlas.children]) Object.defineProperty(clip.image, 'naturalWidth', { value: 100 })
    const calls = []
    const ctx = { save() {}, restore() {}, translate() {}, drawImage: (_image, ...args) => calls.push(args) }
    atlas.drawLocal(ctx, { width: 80, height: 75 }, 'idle', .15)
    return calls
  }
  const original = draw()
  const smaller = draw({ gameAssets, assetSize: { ratio: .5 } })
  assert.deepEqual(smaller, original.map(call => call.map((number, index) => index < 4 ? number / 2 : number)))
})

test('a plane and a flag bearer on a phone draw from their smaller atlases', async() => {
  createPageElements()
  const { default: Fighter, fighterKinds } = await import('/core/gameplay/bodies/aircraft/Fighter.js')
  const { default: FlagBearer } = await import('/core/gameplay/bodies/soldiers/FlagBearer.js')
  const { default: PictureAircraftSprite, aircraftPictures } = await import('/core/actor/aircraft/PictureAircraftSprite.js')
  const { default: FlagBearerSprite } = await import('/core/actor/soldiers/FlagBearerSprite.js')
  const { sideProjection } = await import('/core/actor/projection.js')
  const smaller = src => ({ width: 2000, height: 2000, variants: [{ path: `/assets/images/${src}-phone.webp`, width: 1500, height: 1500 }] })
  const plane = aircraftPictures.fiatCr42.src, bearer = 'game-ready/vojnici/partisan-bearer.webp'
  const camera = { cameraX: 0, cameraY: 0, gameAssets: { entries: { [`/assets/images/${plane}`]: smaller(plane),
    [`/assets/images/${bearer}`]: smaller(bearer) } } }
  const projection = sideProjection({ pxPerMeter: 40, groundY: 400 })
  const views = [
    new PictureAircraftSprite(new Fighter({ kind: fighterKinds.fiatCr42, x: 10, y: 6 }),
      { picture: aircraftPictures.fiatCr42, projection, camera }),
    new FlagBearerSprite(new FlagBearer({ x: 1 }), { flagTime: () => 0, projection, camera }),
  ]
  for (const view of views) {
    assert.match(view.sheet.image.src, /-phone\.webp$/)
    assert.equal(view.image.src, view.sheet.image.src, 'the body and its atlas load one file')
  }
})
