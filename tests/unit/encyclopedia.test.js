import { test } from 'node:test'
import assert from 'node:assert/strict'
import renderEncyclopedia, { partNames } from '/pages/enciklopedija.js'
import { escape } from '/pages/karakteristike.js'

/** Every part of the encyclopedia, drawn one after another. */
const renderAll = () => partNames.map(name => {
  const root = { innerHTML: '' }
  renderEncyclopedia(root, name)
  return root.innerHTML
}).join('')

test('encyclopedia tables hide notes while the JSON data retains them', async() => {
  const [models, weapons] = await Promise.all([
    import('/data/modelStatistics.json', { with: { type: 'json' } }),
    import('/data/weaponStatistics.json', { with: { type: 'json' } }),
  ])
  assert.doesNotMatch(renderAll(), /<th>Napomena<\/th>/)
  assert.ok(Object.values(models.default).some(record => record.note))
  assert.ok(Object.values(weapons.default).some(record => record.note))
})

test('encyclopedia shows every uniform section, and each uniform picture and original exists', async() => {
  const { existsSync } = await import('node:fs')
  const { default: uniforms } = await import('/data/theatre/uniforms.json', { with: { type: 'json' } })
  const root = { innerHTML: '' }
  renderEncyclopedia(root, 'uniforme')

  for (const { id, records } of uniforms) {
    assert.match(root.innerHTML, new RegExp(`<h3 id="${id}">`))
    for (const { src, full = src } of records.flatMap(record => record.images))
      for (const path of [src, full]) assert.ok(existsSync(new URL(`../..${path}`, import.meta.url)), path)
  }
})

test('each weapon\'s characteristics show, through its transcript record, its gun or its own row', async() => {
  const [{ default: weapons }, { default: infantry }, { default: machines }] = await Promise.all([
    import('/data/weaponStatistics.json', { with: { type: 'json' } }),
    import('/data/theatre/infantryWeapons.json', { with: { type: 'json' } }),
    import('/data/modelStatistics.json', { with: { type: 'json' } }),
  ])
  const shownNames = renderAll().split('<tr>').slice(1).map(row => row.slice('<td>'.length, row.indexOf('</td>'))
    .replace(/ <a class="model".*/, '').replace(/<[^>]+>/g, ''))
  const linked = new Set([...infantry.map(({ statistics }) => statistics), ...Object.values(machines).map(({ firearm }) => firearm)])
  for (const [key, { name }] of Object.entries(weapons))
    assert.ok(linked.has(key) || shownNames.includes(escape(name)), name)
  for (const key of linked) if (key) assert.ok(weapons[key], key)
})

test('the encyclopedia links only to 3D models in the catalogue, besides its tabs and contents', () => {
  const links = [...renderAll().matchAll(/href="([^"]*)"/g)].map(([, href]) => href)
  const allowed = href => href.startsWith('/pages/catalog.html#3d/') || href.startsWith('#') || /^\/pages\/[a-z]+\.html$/.test(href)
  assert.deepEqual(links.filter(href => !allowed(href)), [])
})
