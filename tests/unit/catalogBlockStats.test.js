import { test } from 'node:test'
import assert from 'node:assert/strict'
import { blockStats } from '/catalog/blockStats.js'
import { infoSection } from '/catalog/infoSection.js'
import { modelPerformance } from '/core/gameplay/modelPerformance.js'
import Tank from '/core/gameplay/bodies/vehicles/Tank.js'
import GameClock from '/core/runtime/GameClock.js'

test('the catalog shows a tank model its real mass, top speed and gun, not balance shares', () => {
  const panzer = new Tank({ clock: new GameClock(), performance: modelPerformance['panzer-iv'] })
  const text = infoSection(blockStats(panzer)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
  assert.match(text, /Masa 25 t/)
  assert.match(text, /Brzina 38 km\/h/)
  assert.match(text, /Naoružanje 7,5 cm KwK 40 L\/48/)
  assert.doesNotMatch(text, /%/)
})

test('the catalog shows the planes their real mass, top speed and guns, as it does the tanks', async() => {
  const { description: bomber } = await import('/core3d/aircraft/derived/Liberator.js')
  const { description: fighter } = await import('/core3d/aircraft/derived/Messerschmitt.js')
  const { default: Transport } = await import('/core/gameplay/bodies/aircraft/Transport.js')
  const text = body => infoSection(blockStats(body)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
  assert.match(text({ physical: bomber.physical }), /Masa 16,6 t Brzina 467 km\/h Naoružanje 10 × 12,7 mm M2 Browning/)
  assert.match(text({ physical: fighter.physical }), /Masa 2,2 t Brzina 530 km\/h/)
  assert.match(text(new Transport()), /Masa 5,7 t Brzina 265,5 km\/h/)
})

test('the Info opens with the block\'s description, above its values', () => {
  const html = infoSection([['Okvir', '5']], false, 'Sovjetska puška')
  assert.ok(html.indexOf('Sovjetska puška') < html.indexOf('Okvir'))
  assert.match(infoSection([], false, 'Nemački bacač plamena.'), /Nemački bacač plamena\./)
})

test('every machine in the model statistics has a one-sentence description for its Info', async() => {
  const { default: modelStatistics } = await import('/data/modelStatistics.json', { with: { type: 'json' } })
  for (const [key, { description }] of Object.entries(modelStatistics))
    assert.match(description ?? '', /^[A-ZČĆŠĐŽ].*\.$/u, key)
})

test('a machine\'s Info opens with its description from the model statistics, a gun\'s with its story\'s', async() => {
  const { blockIntro } = await import('/catalog/blockStats.js')
  assert.equal(blockIntro({}, { physical: { description: 'Nemački teški tenk.' } }), 'Nemački teški tenk.')
  assert.equal(blockIntro({ intro: 'Sovjetska puška.' }, {}), 'Sovjetska puška.')
  assert.equal(blockIntro({}, {}), undefined)
})
