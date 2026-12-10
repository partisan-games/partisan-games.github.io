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

test('encyclopedia shows every uniform section, and each uniform picture and original exists', async() => {
  const { existsSync } = await import('node:fs')
  const { default: uniforms } = await import('/data/theatre/uniforms.json', { with: { type: 'json' } })
  const root = { innerHTML: '' }
  renderEncyclopedia(root)

  for (const { id, records } of uniforms) {
    assert.match(root.innerHTML, new RegExp(`<h3 id="${id}">`))
    for (const { src, full = src } of records.flatMap(record => record.images))
      for (const path of [src, full]) assert.ok(existsSync(new URL(`../..${path}`, import.meta.url)), path)
  }
})
