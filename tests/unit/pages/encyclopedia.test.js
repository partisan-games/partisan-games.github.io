import { test } from 'node:test'
import assert from 'node:assert/strict'
import renderEncyclopedia, { partNames, variantLabels } from '/pages/enciklopedija.js'
import { escape, gunsAndBombs } from '/pages/karakteristike.js'
import { createPageElements } from '../helpers/dom.js'

/** Every part of the encyclopedia, drawn one after another. */
const renderAll = () => partNames.map(name => {
  const root = { innerHTML: '' }
  renderEncyclopedia(root, name)
  return root.innerHTML
}).join('')

test('encyclopedia tables show wartime context except for uniforms and insignia', () => {
  for (const part of partNames) {
    const root = { innerHTML: '' }
    renderEncyclopedia(root, part)
    const tables = [...root.innerHTML.matchAll(/<table>\s*<thead><tr>(.*?)<\/tr><\/thead>/g)]
    assert.ok(tables.length, part)
    for (const [, headings] of tables) {
      assert.match(headings, /^<th>Model<\/th><th>Zemlja<\/th>/)
      if (['uniforme', 'oznake'].includes(part)) assert.doesNotMatch(headings, /<th>Na ratištu<\/th>/)
      else assert.match(headings, /<th>Na ratištu<\/th>$/)
    }
  }
})

test('truck rows show known provenance and distinguish uncertain identifications', () => {
  const page = { innerHTML: '' }
  renderEncyclopedia(page, 'vozila')
  const rows = page.innerHTML.split('</tr>')
  const chevrolet = rows.find(row => row.includes('Chevrolet G7107'))
  assert.match(chevrolet, /<td>SAD<\/td>/)
  assert.match(chevrolet, /Beogradska operacija, oktobar 1944/)
  const spa = rows.find(row => row.includes('SPA CL39'))
  assert.match(spa, /<td>Italija<\/td>/)
  assert.match(spa, /Prozor, februar 1943\. Mogući tip/)
})

test('short wartime descriptions can also be clipped when the column is narrow', () => {
  const root = { innerHTML: '' }
  renderEncyclopedia(root, 'oklopna')
  const row = root.innerHTML.split('</tr>').find(markup => markup.includes('title="Sd.Kfz. 254"'))
  assert.match(row, /<td><span class="clip">April 1941\.[^<]+<\/span><\/td>$/)
})

test('encyclopedia tables hide notes while the JSON data retains them', async() => {
  const [models, weapons] = await Promise.all([
    import('/data/modelStatistics.json', { with: { type: 'json' } }),
    import('/data/weaponStatistics.json', { with: { type: 'json' } }),
  ])
  assert.doesNotMatch(renderAll(), /<th>Napomena<\/th>/)
  assert.ok(Object.values(models.default).some(record => record.note))
  assert.ok(Object.values(weapons.default).some(record => record.note))
})

test('encyclopedia shows every uniform section, and each uniform and insignia picture and original exists', async() => {
  const { existsSync } = await import('node:fs')
  const { default: uniforms } = await import('/data/theatre/uniforms.json', { with: { type: 'json' } })
  const { default: insignia } = await import('/data/theatre/insignia.json', { with: { type: 'json' } })
  for (const { src } of insignia.flatMap(({ records }) => records.flatMap(record => record.images)))
    assert.ok(existsSync(new URL(`../../..${src}`, import.meta.url)), src)
  const root = { innerHTML: '' }
  renderEncyclopedia(root, 'uniforme')

  for (const { id, records } of uniforms) {
    assert.match(root.innerHTML, new RegExp(`<h3 id="${id}">`))
    for (const { src, full = src } of records.flatMap(record => record.images))
      for (const path of [src, full]) assert.ok(existsSync(new URL(`../../..${path}`, import.meta.url)), path)
  }
})

test('each weapon\'s characteristics show, through its transcript record, its gun or its own row, but aircraft guns, which have no table (owner)', async() => {
  const [{ default: weapons }, { default: infantry }, { default: machines }] = await Promise.all([
    import('/data/weaponStatistics.json', { with: { type: 'json' } }),
    import('/data/theatre/infantryWeapons.json', { with: { type: 'json' } }),
    import('/data/modelStatistics.json', { with: { type: 'json' } }),
  ])
  const shownNames = renderAll().split('<tr>').slice(1).map(row => row.slice('<td>'.length, row.indexOf('</td>'))
    .replace(/ <a class="model".*/, '').replace(/<[^>]+>/g, ''))
  const linked = new Set([...infantry.map(({ statistics }) => statistics), ...Object.values(machines).map(({ firearm }) => firearm)])
  for (const [key, { name }] of Object.entries(weapons).filter(([, { type }]) => !/^(teški )?avionski /i.test(type)))
    assert.ok(linked.has(key) || shownNames.includes(escape(name)), name)
  for (const key of linked) if (key) assert.ok(weapons[key], key)
})

test('the arms page splits every infantry weapon into one section of its category, rifles, pistols, guns and bombs first (owner)', async() => {
  const [{ default: weapons }, { default: infantry }] = await Promise.all([
    import('/data/weaponStatistics.json', { with: { type: 'json' } }),
    import('/data/theatre/infantryWeapons.json', { with: { type: 'json' } }),
  ])
  const root = { innerHTML: '' }
  renderEncyclopedia(root, 'naoruzanje')
  const sections = root.innerHTML.split('<h2 id="').slice(1).map(part => [part.slice(0, part.indexOf('"')), part.split('<tr><td>').length - 1])
  assert.deepEqual(sections.slice(0, 5).map(([id]) => id), ['puske', 'pistolji', 'automati', 'mitraljezi', 'bombe'])
  const types = new Set(infantry.map(({ type }) => type))
  const transcribed = new Set(infantry.map(({ statistics }) => statistics))
  const extra = Object.entries(weapons).filter(([key, { type }]) => !transcribed.has(key) && types.has(type)).length
  assert.equal(sections.reduce((sum, [, rows]) => sum + rows, 0), infantry.filter(({ outOfWar }) => !outOfWar).length + extra)
})

test('the encyclopedia links only to 3D models in the catalogue, besides its tabs and contents', () => {
  const links = [...renderAll().matchAll(/href="([^"]*)"/g)].map(([, href]) => href)
  const allowed = href => href.startsWith('/pages/katalog.html#3d/') || href.startsWith('#') || /^\/pages\/[a-z]+\.html$/.test(href)
  assert.deepEqual(links.filter(href => !allowed(href)), [])
})

test('vehicle and artillery tables display every registered model link on its own row, leaving unmodelled types plain', async() => {
  const { default: machines } = await import('/data/modelStatistics.json', { with: { type: 'json' } })
  const root = document.createElement('main')
  const rows = ['vozila', 'artiljerija'].flatMap(part => {
    renderEncyclopedia(root, part)
    return [...root.querySelectorAll('tbody tr')].map(row => row.firstElementChild)
  })
  for (const record of Object.values(machines).filter(({ group }) => ['truck', 'car', 'motorcycle', 'gun'].includes(group))) {
    const cell = rows.find(cell => cell.textContent === record.name || cell.textContent.startsWith(record.name + ' '))
    assert.ok(cell, record.name)
    assert.deepEqual([...cell.querySelectorAll('a')].map(link => link.getAttribute('href')),
      (record.models ?? []).map(address => `/pages/katalog.html#${address}`), record.name)
  }
})

test('vehicle and artillery links name existing catalogue stories, and pool vehicles with statistics are linked', async() => {
  createPageElements()
  const [{ default: kinds }, { addressOf, lastingAddressOf }, { default: pool }, { default: machines }] = await Promise.all([
    import('/catalog/stories/index.js'), import('/catalog/catalog.js'),
    import('/data/ww2Vehicles.json', { with: { type: 'json' } }),
    import('/data/modelStatistics.json', { with: { type: 'json' } }),
  ])
  const entries = kinds.flatMap(kind => kind.stories.map(story => ({ story, address: lastingAddressOf(kinds, kind, story) })))
  const available = new Set([...entries.map(({ address }) => address),
    ...kinds.flatMap(kind => kind.stories.map(story => addressOf(kind, story)))])
  const html = ['vozila', 'artiljerija'].map(part => {
    const root = { innerHTML: '' }
    renderEncyclopedia(root, part)
    return root.innerHTML
  }).join('')
  const linked = new Set([...html.matchAll(/href="\/pages\/katalog.html#([^"]*)"/g)].map(([, address]) => address))
  for (const address of linked) assert.ok(available.has(address), address)
  for (const [id, record] of Object.entries(pool)) {
    const statistics = machines[record.physicalModel ?? id] ?? machines[id.replace(/(-lowpoly|-top|-paper|-detailed)?(-\d+)?$/, '')]
    if (!['truck', 'car', 'motorcycle'].includes(statistics?.group)) continue
    const entry = entries.find(({ story }) => story.id === `${id}-3d`)
    if (entry) assert.ok(linked.has(entry.address), entry.story.name)
  }
})

test('the one lowpoly model beside a machine\'s own is linked as just lowpoly, two keep their addresses', async() => {
  const { modelName } = await import('/pages/karakteristike.js')
  const one = modelName({ name: 'Spitfire', models: ['3d/avioni/spitfire', '3d/avioni/spitfire-lowpoly'], defaultModel: '3d/avioni/spitfire' })
  assert.match(one, />lowpoly<\/a>$/)
  const two = modelName({ name: 'Sherman', models: ['3d/tenkovi/m4', '3d/tenkovi/m4-lowpoly', '3d/tenkovi/m4-76-lowpoly'], defaultModel: '3d/tenkovi/m4' })
  assert.match(two, />m4-lowpoly<\/a> .*>m4-76-lowpoly<\/a>$/)
})

test('encyclopedia tables list their records by country, those without one last, then by name with numbers by size', async() => {
  const { ordered } = await import('/pages/karakteristike.js')
  const names = ordered([{ name: 'He 111', country: 'Nemačka' }, { name: 'Fury', country: 'Britanija, licenca' }, { name: 'Bez' },
    { name: 'He 70', country: 'Nemačka' }]).map(({ name }) => name)
  assert.deepEqual(names, ['Fury', 'He 70', 'He 111', 'Bez'])
})

test('variants of one type are labelled by what tells them apart, each by a word at least, unrelated names in full', () => {
  assert.deepEqual(variantLabels(['Messerschmitt Bf 109 G-6', 'Messerschmitt Bf 109 E-3']), ['G-6', 'E-3'])
  assert.deepEqual(variantLabels(['Panzer IV', 'Panzer IV G']), ['IV', 'IV G'])
  assert.deepEqual(variantLabels(['Fiat G.50', 'Ikarus IK-2']), ['Fiat G.50', 'Ikarus IK-2'])
  assert.deepEqual(variantLabels([]), [])
  assert.deepEqual(variantLabels(['Fiat G.50']), ['Fiat G.50'])
})

test('an aircraft\'s bombs are taken out of its armament for their own column', () => {
  assert.deepEqual(gunsAndBombs({ armament: '2 × 13 mm MG 131; 250 kg bombi' }), ['2 × 13 mm MG 131', '250 kg bombi'])
  assert.deepEqual(gunsAndBombs({ armament: '2 × 7,92 mm MG 17' }), ['2 × 7,92 mm MG 17', undefined])
  const page = { innerHTML: '' }
  renderEncyclopedia(page, 'avioni')
  assert.doesNotMatch(page.innerHTML, /Messerschmitt Bf 109 G-6: /)
})

test('every model the encyclopedia pictures has its saved small picture', async() => {
  const { picturedModel } = await import('/pages/karakteristike.js')
  const { default: thumbnails } = await import('/assets/images/thumbnails/thumbnails.json', { with: { type: 'json' } })
  const { default: modelStatistics } = await import('/data/modelStatistics.json', { with: { type: 'json' } })
  const json = async name => (await import(`/data/theatre/${name}.json`, { with: { type: 'json' } })).default
  const tables = [...await Promise.all(['tanks', 'armoredVehicles', 'aircraft', 'ships'].map(async name => (await json(name)).records)),
    await json('infantryWeapons')]
  const machines = Object.values(modelStatistics).filter(({ group }) => ['truck', 'car', 'motorcycle', 'gun'].includes(group))
  const pictured = new Set([...tables.flat(), ...machines].filter(({ outOfWar }) => !outOfWar).map(picturedModel).filter(Boolean))
  // scripts/thumbnails.mjs saves them: `node scripts/thumbnails.mjs <address>...`
  assert.deepEqual([...pictured].filter(address => !thumbnails.includes(address)), [])
})

test('each vehicle category has its section on one page only, and every vehicle of the front shows', async() => {
  const { default: categories } = await import('/data/vehicleCategories.json', { with: { type: 'json' } })
  const { categorySection } = await import('/pages/karakteristike.js')
  const { default: modelStatistics } = await import('/data/modelStatistics.json', { with: { type: 'json' } })
  const pages = partNames.map(name => {
    const root = { innerHTML: '' }
    renderEncyclopedia(root, name)
    return root.innerHTML
  })
  for (const id of Object.keys(categories)) {
    const [section] = categorySection(id)
    assert.ok(pages.filter(page => page.includes(`id="${section}"`)).length <= 1, `${section} on more than one page`)
  }
  const all = pages.join('')
  for (const file of ['tanks', 'armoredVehicles']) {
    const { default: { records } } = await import(`/data/theatre/${file}.json`, { with: { type: 'json' } })
    // one told on the row of its statistics shows under their name
    for (const { name, outOfWar, statistics = [] } of records) if (!outOfWar) assert.ok([name, ...[statistics].flat()
      .map(id => modelStatistics[id]?.name)].some(shown => shown && all.includes(escape(shown))), `${name} shows nowhere`)
  }
})
