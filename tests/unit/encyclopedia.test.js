import { test } from 'node:test'
import assert from 'node:assert/strict'
import renderEncyclopedia from '/pages/enciklopedija.js'

test('encyclopedia tables hide notes while the JSON data retains them', async() => {
  const [models, weapons] = await Promise.all([
    import('/data/modelStatistics.json', { with: { type: 'json' } }),
    import('/data/weaponStatistics.json', { with: { type: 'json' } }),
  ])
  const root = { innerHTML: '' }
  renderEncyclopedia(root)

  assert.doesNotMatch(root.innerHTML, /<th>Napomena<\/th>/)
  assert.ok(Object.values(models.default).some(record => record.note))
  assert.ok(Object.values(weapons.default).some(record => record.note))
})
