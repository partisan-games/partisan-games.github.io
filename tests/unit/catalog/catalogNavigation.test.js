import { test, before } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from '../helpers/dom.js'
import { loadImages } from '../helpers/images.js'

let kinds, createCatalog, findStory, frameOf, groupOf, withSubgroups, addressByIds, scales
before(async() => {
  createPageElements()
  ;({ default: kinds } = await import('/catalog/stories/index.js'))
  ;({ createCatalog, findStory, frameOf, groupOf, withSubgroups } = await import('/catalog/catalog.js'))
  ;({ default: scales } = await import('/catalog/scales.js'))
  ;({ addressByIds } = await import('../helpers/catalogAddress.js'))
})

test('Do 17 is one story, with former lowpoly addresses leading to its default', () => {
  for (const prefix of ['3d/', '3d/avioni/']) {
    assert.equal(findStory(kinds, prefix + 'dornier-do-17').story.id, 'do-17-3d')
    assert.equal(findStory(kinds, prefix + 'dornier-do-17-lowpoly').story.id, 'do-17-3d')
  }
})

test('MG 42 is one story and its former lowpoly addresses open that default', () => {
  for (const prefix of ['3d/', '3d/oruzje/'])
    assert.equal(findStory(kinds, prefix + 'mg-42-lowpoly').story, findStory(kinds, prefix + 'mg-42').story)
})

test('stories of one sort get a section of their own once there are five of them', () => {
  const tanks = count => Array.from({ length: count }, (_, i) => ({ id: `tenk-${i}`, name: `Tenk ${i}`, subgroup: 'Tenkovi' }))
  const groupsOf = stories => {
    const [kind] = withSubgroups([{ id: 'vozila', title: 'Vozila', stories }])
    return stories.map(story => groupOf(kind, story).join('/'))
  }
  const car = { id: 'auto', name: 'Auto', subgroup: 'Automobili' }
  assert.deepEqual(new Set(groupsOf([...tanks(4), car])), new Set(['Vozila']))
  assert.deepEqual(groupsOf([...tanks(5), car]), [...Array(5).fill('Tenkovi'), 'Vozila'])
})

test('redrawn scenery has its own entries, loads the game art and fits the stage', async t => {
  const scenery = [
    ['crkva-do-trsta', 'Građevine', 'scenery/crkva-do-trsta.webp', [213, 239]],
    ['kamena-kuca-do-trsta', 'Građevine', 'scenery/do-trsta/kuca-04.webp', [163, 148]],
    ['kuca-sa-dimnjakom-do-trsta', 'Građevine', 'scenery/do-trsta/kuca-07.webp', [113, 135]],
    ['aerodrom-franjo-kluz', 'Građevine', 'scenery/franjo-kluz/aerodrom.webp', [780, 600]],
    ['rusevina-franjo-kluz', 'Ruine', 'scenery/franjo-kluz/ruina.webp', [740, 276]],
    ['baza-vis', 'Građevine', 'scenery/vis/baza.webp', [1536, 1024]],
    ['ostrvo-vis', 'Teren', 'scenery/vis/ostrvo.webp', [62, 63]],
    ['sumarak', 'Teren', 'scenery/shumarak.webp', [202, 88]],
    ['krater-neretva', 'Tragovi rata', 'scenery/neretva-crater.webp', [416, 124]],
    ['granata', 'Predmeti', 'projektili/granata.webp', [32, 8]],
  ]
  loadImages(t, Object.fromEntries(scenery.map(([, , path, size]) => [path, size])))
  for (const [id, group, path, [width, height]] of scenery) {
    const { kind, story } = findStory(kinds, addressByIds(kinds, `scenografija/${id}`))
    assert.deepEqual(groupOf(kind, story), ['Scenografija', group])
    const added = []
    const stage = { width: 640, groundY: 400, add: block => added.push(block) }
    const block = story.create(stage)
    assert.deepEqual(added, [block])
    await block.imageLoaded
    assert.ok(block.image.src.endsWith(path), id)
    assert.ok(block.width <= 576 && block.height <= 360, id)
    assert.ok(Math.abs(block.width / block.height - width / height) < 1e-9, id)
    assert.equal(block.x, stage.width / 2, id)
    if ((group === 'Građevine' && id !== 'baza-vis') || id === 'sumarak')
      assert.equal(block.y + block.height / 2, stage.groundY, id)
  }
})

test('fallen scenery keeps one pose per faction and all battlefields link to existing props', async() => {
  const { default: sceneryArt } = await import('/core/sceneryArt.js')
  const { battlefields } = await import('/scenes/syrmian-front/battlefields.js')
  const { places } = await import('/scenes/uprising/Battlefield.js')
  const kind = kinds.find(({ id }) => id === 'scenografija')
  const fallen = kind.stories.filter(story => groupOf(kind, story).at(-1) === 'Pali borci')
  assert.deepEqual(fallen.map(({ id }) => id),
    ['partisan-fallen-prone', 'german-fallen-supine', 'italian-fallen-side'])
  for (const battlefield of [...Object.values(battlefields), ...Object.values(places)])
    for (const { id } of battlefield.props ?? []) assert.ok(sceneryArt[id], id)
})

test('Drvar sprites stay under 2D despite needing a 3D stage, while real models stay under 3D', () => {
  const root = document.createElement('nav')
  createCatalog(root, kinds)
  for (const [kind, id, dimension] of [
    ['vojnici', 'nemacki-padobranac', '2D'],
    ['vojnici', 'nemacki-vojnik-spreda', '2D'],
    ['avioni', 'junkers-ju-52', '2D'],
    ['letelice-3d', 'junkers-ju-52-model', '3D'],
    ['scenografija-3d', 'drvar-crkva', '3D'],
  ]) {
    const link = root.querySelector(`a[href="#${addressByIds(kinds, `${kind}/${id}`)}"]`)
    assert.ok(link, id)
    let group = link.closest('details')
    while (group.parentElement.closest('details')) group = group.parentElement.closest('details')
    assert.equal(group.querySelector(':scope > summary').textContent, dimension, id)
  }
})

test('every train stands under Vozovi, its armoured trains, locomotives and wagons each in their own group', () => {
  const split = withSubgroups(kinds)
  for (const kind of split) for (const story of kind.stories.filter(story => story.id?.startsWith('vagon-')))
    assert.equal(groupOf(kind, story)[0], 'Vozovi', story.name)
})

test('every train in the catalog opens its Info with its description', () => {
  const trains = kinds.flatMap(kind => kind.stories).filter(story => story.id?.startsWith('vagon-'))
  assert.ok(trains.length > 0)
  for (const story of trains) assert.match(story.intro ?? '', /^[A-ZČĆŠĐŽ].*\.$/u, story.name)
})

test('3D comes before 2D', () => {
  const root = document.createElement('nav')
  createCatalog(root, kinds)
  assert.deepEqual([...root.querySelectorAll(':scope > div > details > summary')].map(summary => summary.textContent), ['3D', '2D'])
})

test('the partisan women stand after the men, set apart by a line', () => {
  const root = document.createElement('nav')
  createCatalog(root, kinds)
  const dimension3d = [...root.querySelectorAll('summary')].find(summary => summary.textContent === '3D').parentElement
  const group3d = title => [...dimension3d.querySelectorAll('summary')].find(summary => summary.textContent === title).parentElement
  const links = [...group3d('Partizani').querySelectorAll(':scope > a')]
  const band = links.map(link => link.classList.contains('catalog-second-band'))
  assert.ok(band.includes(false), 'a first band')
  assert.deepEqual(band, [...band].sort((a, b) => a - b), 'the second band last')
  assert.ok(band[links.findIndex(link => link.textContent === 'Milka')], 'Milka in the second band')
})

test('in every group the names go in the alphabet, each band apart', () => {
  const root = document.createElement('nav')
  createCatalog(root, kinds)
  for (const group of root.querySelectorAll('details')) {
    const links = [...group.querySelectorAll(':scope > a')]
    for (const second of [false, true]) {
      const names = links.filter(link => link.classList.contains('catalog-second-band') === second).map(link => link.textContent)
      assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, 'sr')), group.querySelector(':scope > summary').textContent)
    }
  }
})

test('2D and 3D name their sections alike and show them in one order', () => {
  const root = document.createElement('nav')
  createCatalog(root, kinds)
  const sections = dimension => [...[...root.querySelectorAll('details')]
    .find(group => group.querySelector(':scope > summary').textContent === dimension)
    .querySelectorAll(':scope > details > summary')].map(summary => summary.textContent)
  const twoD = sections('2D'), threeD = sections('3D')
  assert.deepEqual(twoD, ['Vojnici', 'Tenkovi', 'Oklopna vozila', 'Obična vozila', 'Vozila', 'Avioni', 'Brodovi', 'Artiljerija', 'Scenografija'])
  // the guns on their own are only 3D models (owner, 2026-12-02), and so are enough trains for a section
  const shared = threeD.filter(name => !['Oružje', 'Vozovi'].includes(name))
  assert.deepEqual(shared, twoD.filter(name => shared.includes(name)), 'every other 3D section is a 2D one, in the same order')
})

test('chetniks have their own army group, not the miscellaneous one', () => {
  const soldiers = kinds.find(({ id }) => id === 'vojnici')
  const chetnik = soldiers.stories.find(({ id }) => id === 'cetnik-strelac')
  const front = findStory(kinds, '2d/vojnici/cetnici/strelac-sajkaca/spreda')
  assert.equal(front.story, chetnik)
  assert.equal(front.look.value, 'front')
  const side = findStory(kinds, '2d/vojnici/cetnici/strelac-sajkaca/bocno')
  assert.equal(side.story, chetnik)
  assert.equal(side.look.value, 'side')
  assert.deepEqual(groupOf(soldiers, chetnik), ['Vojnici', 'Četnici'])
  const { kind, story } = findStory(kinds, '3d/vojnici/cetnici/strelac-subara')
  assert.equal(story.id, 'cetnik-strelac-3d')
  assert.deepEqual(groupOf(kind, story), ['Vojnici', 'Četnici'])
  const subara = findStory(kinds, '3d/vojnici/cetnici/mitraljezac')
  assert.equal(subara.story.name, 'Mitraljezac')
  assert.deepEqual(groupOf(subara.kind, subara.story), ['Vojnici', 'Četnici'])
})

test('the Chetnik assault soldier has one catalogue entry with both view choices', () => {
  const root = document.createElement('nav')
  createCatalog(root, kinds)
  const links = root.querySelectorAll('a[href^="#2d/vojnici/cetnici/jurisnik"]')
  assert.equal(links.length, 1)
  assert.equal(links[0].textContent, 'Jurišnik')
  assert.equal(links[0].parentElement.firstElementChild.textContent, 'Četnici')
  const front = findStory(kinds, '2d/vojnici/cetnici/jurisnik/spreda')
  const side = findStory(kinds, '2d/vojnici/cetnici/jurisnik/bocno')
  assert.equal(front.story, side.story)
  assert.deepEqual(front.story.looks.map(look => look.name), ['Bočno', 'Spreda'])
  assert.deepEqual(groupOf(front.kind, front.story), ['Vojnici', 'Četnici'])
})

test('the catalogue without an address shows the first entry of its list', () => {
  const root = document.createElement('nav')
  createCatalog(root, kinds)
  const { story } = findStory(kinds, '')
  assert.equal(root.querySelector('a').textContent, story.name)
})

test('Partizani and Nemci are the first two army groups in both dimensions', () => {
  const root = document.createElement('nav')
  createCatalog(root, kinds)
  const soldiers = [...root.querySelectorAll('summary')].filter(heading => heading.textContent === 'Vojnici')
  assert.equal(soldiers.length, 2)
  for (const heading of soldiers) {
    const armies = [...heading.parentElement.querySelectorAll(':scope > details > summary')]
    assert.deepEqual(armies.slice(0, 2).map(army => army.textContent), ['Partizani', 'Nemci'])
  }
})

test('models that share a factory are separate actors, each with its own address', () => {
  for (const [kind, ids] of [
    ['brodovi', ['nemacki-patrolni-camac', 'nemacki-mali-camac', 'rboot']],
    ['vozila', ['m15-42', 'stug-iii', 'hotchkiss']],
  ]) {
    const resolved = ids.map(id => findStory(kinds, addressByIds(kinds, `${kind}/${id}`)).story)
    assert.deepEqual(resolved.map(({ id }) => id), ids)
    for (const actor of resolved) assert.equal(actor.looks, undefined)
  }
})

test('the Liberator has one catalogue model with two looks', () => {
  const stories = kinds.flatMap(kind => kind.stories).filter(story => story.id.startsWith('bombarder-b-24'))
  assert.deepEqual(stories.map(story => story.id), ['bombarder-b-24-3d'])
  const path = '3d/avioni/consolidated-b-24-liberator'
  assert.equal(findStory(kinds, path).look.id, 'pixel-art')
  assert.equal(findStory(kinds, `${path}/osnovna`).look.id, 'original')
})

test('the worker chooses his weapon apart from his clothes and opens with a rifle', () => {
  const at = path => findStory(kinds, addressByIds(kinds, `drugi-svetski-rat-3d/${path}`))
  const worker = at('radnik-3d')
  assert.equal(worker.story.name, 'Radnik')
  assert.equal(worker.look.id, 'plava', 'pixel art is his default look (owner)')
  assert.equal(worker.weapon.id, 'kar98k')
  assert.equal(at('radnik-3d/smedja/mp40').weapon.id, 'mp40', 'any clothes, any weapon')
  assert.equal(at('radnik-3d/smedja/cev').weapon.value, 'pipe')
  assert.equal(at('radnik-3d/smedja/goloruk').weapon.value, 'unarmed')
})

test('a cap of a figure\'s model, with no head modelled under it, is no accessory to take off', () => {
  const at = path => findStory(kinds, addressByIds(kinds, `drugi-svetski-rat-3d/${path}`)).story
  for (const id of ['partizan-3d', 'partizan-jednostavan-model-3d', 'sovjetski-partizan-3d'])
    assert.ok(!at(id).accessories.some(accessory => accessory.id === 'kapa'), id)
  assert.ok(at('radnik-3d').accessories.some(accessory => accessory.id === 'kapa'), 'the worker\'s comes off')
})

test('every partisan who wears a partisan cap chooses any of its looks where it is moved, as the cap shows them', async() => {
  const { capLooks } = await import('/core3d/actor/derived/ww2/PartisanCap.js')
  const cap = findStory(kinds, addressByIds(kinds, 'scenografija-3d/partizanska-kapa')).story
  assert.deepEqual(cap.looks.map(({ id }) => id), capLooks.map(({ id }) => id))
  const kind = kinds.find(({ stories }) => stories.some(({ id }) => id === 'marsal-tito-3d'))
  const capped = withSubgroups([kind])[0].stories.filter(story => groupOf(kind, story)[1] === 'Partizani'
    && story.accessories?.some(({ id }) => id === 'kapa') && story.id !== 'radnik-3d')
  assert.ok(capped.length >= 8, capped.map(({ id }) => id).join())
  for (const story of capped) {
    const look = story.tuning.find(({ id }) => id === 'kapa')?.controls.find(({ key }) => key === 'look')
    assert.deepEqual(look?.options.map(({ value }) => value), capLooks.map(({ id }) => id), story.id)
  }
})

test('Tito opens as commander with his Walther PP and can still go bare-handed', () => {
  const tito = findStory(kinds, addressByIds(kinds, 'drugi-svetski-rat-3d/marsal-tito-3d'))
  assert.equal(tito.look.id, 'komandant')
  assert.equal(tito.weapon.firearm, 'waltherPp')
  assert.ok(tito.story.weapons.some(({ value }) => value === 'unarmed'))
})

test('infantry looks open the equipment of the right individual, and an unknown look the default', () => {
  const open = path => findStory(kinds, addressByIds(kinds, `drugi-svetski-rat-3d/${path}`))
  const { story: lowpoly, look: lowpolyDefault } = open('partizan-jednostavan-model-3d')
  assert.equal(lowpoly.name, 'Sava')
  assert.equal(lowpolyDefault.id, 'smb-dzepovi')
  const nikoletina = open('sovjetski-partizan-3d')
  assert.equal(nikoletina.story.name, 'Nikoletina')
  assert.deepEqual(groupOf(nikoletina.kind, nikoletina.story), ['Vojnici', 'Partizani'])
  assert.equal(nikoletina.look.id, 'siva-pixel-art', 'the grey pixel art is his default look (owner, 2026-12-09)')
  assert.deepEqual(nikoletina.story.looks.map(({ id }) => id), ['siva-pixel-art', 'pixel-art'])
  const grey = open('sovjetski-partizan-3d/siva-pixel-art')
  assert.equal(grey.story, nikoletina.story)
  const address = addressByIds(kinds, 'drugi-svetski-rat-3d/sovjetski-partizan-3d')
  assert.equal(findStory(kinds, `${address}/nepoznat`).look, nikoletina.look, 'an unknown look opens the default')

  const german = open('nemacki-ss-mitraljezac-3d')
  assert.equal(german.look.id, 'feldgrau')
  assert.equal(german.weapon.id, 'mg42')
  const flame = open('nemacki-ss-mitraljezac-3d/maskirna/bacac-plamena')
  assert.equal(flame.story, german.story)
  assert.equal(flame.look.id, 'maskirna', 'any clothes, any weapon')
  assert.equal(flame.weapon.id, 'bacac-plamena')
  assert.notEqual(german.story, open('nemacki-vojnik-3d').story)
})

test('renaming a story changes its address, and two stories at one address are an error', async() => {
  const { addressOf } = await import('/catalog/catalog.js')
  const kind = kinds.find(({ id }) => id === 'scenografija-3d')
  const story = kind.stories[0]
  const renamed = { ...story, name: 'Novi naziv' }
  assert.ok(addressOf(kind, renamed).endsWith('/novi-naziv'))
  const twins = [{ ...kind, stories: [story, { ...story, id: 'twin' }] }]
  assert.throws(() => findStory(twins, ''), /Two stories at the catalogue address/)
})

test('a short address opens the one story of its dimension with that name, and data saves no other', async() => {
  const { addressOf, lastingAddressOf } = await import('/catalog/catalog.js')
  const vehicles = [{ id: 'vozila', title: 'Vozila', stories: [
    { id: 'su-76-3d', name: 'SU-76', dimension: '3d' }, { id: 'panj-a', name: 'Panj', dimension: '3d' },
    { id: 'panj-b', name: 'Panj', dimension: '3d', catalogGroup: ['Selo'] }] }]
  const [kind] = vehicles
  assert.equal(findStory(vehicles, '3d/su-76').story.id, 'su-76-3d')
  assert.equal(lastingAddressOf(vehicles, kind, kind.stories[0]), '3d/su-76')
  // two stories of one name keep their full addresses
  assert.equal(lastingAddressOf(vehicles, kind, kind.stories[2]), addressOf(kind, kind.stories[2]))
  const json = path => import(path, { with: { type: 'json' } }).then(module => module.default)
  const tables = await Promise.all([...['tanks', 'armoredVehicles', 'aircraft', 'ships', 'armoredTrains', 'infantryWeapons']
    .map(name => json(`/data/theatre/${name}.json`).then(table => table.records ?? table)), json('/data/modelStatistics.json').then(Object.values)])
  // a record out of the war names its models only to hide them from the catalogue
  const saved = tables.flat().filter(({ outOfWar }) => !outOfWar)
    .flatMap(({ models = [], variantModels = [], defaultModel }) => [...models, ...variantModels, defaultModel])
    .filter(Boolean)
  for (const address of new Set([...saved, ...await json('/assets/images/thumbnails/thumbnails.json')])) {
    const { kind: found, story } = findStory(kinds, address)
    assert.equal(lastingAddressOf(kinds, found, story), address, address)
  }
})

test('Pixel art is the default look of Koča', () => {
  const candidate = findStory(kinds, '3d/vojnici/partizani/koca')
  assert.equal(candidate.story.name, 'Koča')
  assert.equal(candidate.look.id, 'pixel-art')
  assert.ok(!candidate.story.looks.some(({ id }) => id === 'sutjeska'))
})

test('search opens matching paths, cleared closes them again, and selection opens every ancestor', async() => {
  const root = document.createElement('nav')
  const catalog = createCatalog(root, kinds)
  assert.ok([...root.querySelectorAll('details')].every(group => !group.open), 'every group starts closed')
  const search = root.querySelector('input')
  search.value = 'mali camac'
  search.dispatchEvent(new Event('input'))
  const matches = [...root.querySelectorAll('a')].filter(link => !link.hidden)
  assert.equal(matches.length, 1)
  let parent = matches[0].parentElement
  while (parent !== root) {
    if (parent.tagName === 'DETAILS') assert.equal(parent.open, true)
    parent = parent.parentElement
  }
  search.value = ''
  search.dispatchEvent(new Event('input'))
  assert.equal(matches[0].closest('details').open, false)
  const { kind, story } = findStory(kinds, addressByIds(kinds, 'brodovi/nemacki-mali-camac'))
  catalog.select(kind, story)
  assert.equal(matches[0].getAttribute('aria-current'), 'true')
  assert.equal(matches[0].closest('details').open, true)
  assert.equal(matches[0].parentElement.tagName, 'DETAILS')
  for (const link of root.querySelectorAll('a')) {
    let disclosures = 0
    for (let parent = link.parentElement; parent !== root; parent = parent.parentElement)
      if (parent.tagName === 'DETAILS') disclosures++
    assert.ok(disclosures >= 2 && disclosures <= 3, link.textContent)
  }
  const italian = [...root.querySelectorAll('summary')].find(heading => heading.textContent === 'Italijani')
  assert.equal(italian.parentElement.tagName, 'DETAILS', 'an army folds as its section does')
  assert.ok([...root.querySelectorAll('h3')].some(heading => heading.textContent === 'Bočno'), 'a view is a heading')
  search.value = 'nema-takvog-aktera'
  search.dispatchEvent(new Event('input'))
  assert.equal(root.querySelector('p').hidden, false)
})

test('the triangle range starts unrestricted, includes both bounds and combines with game readiness', async() => {
  const { default: readiness } = await import('/data/modelReadiness.json', { with: { type: 'json' } })
  const { default: catalogTriangles } = await import('/data/catalogTriangles.json', { with: { type: 'json' } })
  const root = document.createElement('nav')
  createCatalog(root, kinds)
  const filters = root.querySelector('.catalog-filters')
  assert.equal(filters.hidden, true, 'the filters wait behind the icon in the search field')
  root.querySelector('.catalog-search button').click()
  assert.equal(filters.hidden, false)
  const [minimum, limit] = [...filters.querySelectorAll('input[type="number"]')]
  const [lower, upper] = [...filters.querySelectorAll('input[type="range"]')]
  const choices = [...filters.querySelectorAll('input[type="radio"]')]
  assert.deepEqual(choices.map(radio => radio.checked), [false, false, true], 'all models, ready or not, are the start')
  const shownFiles = () => [...root.querySelectorAll('a')].filter(link => !link.hidden).map(link => {
    const address = link.getAttribute('href').slice(1)
    const { story } = findStory(kinds, address)
    return (story.id.endsWith('-3d') && readiness.models[story.id.slice(0, -3)])
      || (address in catalogTriangles ? [{ triangles: catalogTriangles[address] }] : [])
  })
  const all = root.querySelectorAll('a').length
  const counts = shownFiles().flat().map(file => file.triangles).filter(Number.isFinite)
  const maximum = Math.max(...counts)
  assert.equal(Number(minimum.value), 0)
  assert.equal(Number(limit.value), maximum, 'the actual largest model is included')
  assert.equal(shownFiles().length, all, 'the full range keeps 2D and unmeasured stories too')
  const shownBetween = (from, to) => {
    minimum.value = '0'
    minimum.dispatchEvent(new Event('input'))
    limit.value = String(to)
    limit.dispatchEvent(new Event('input'))
    minimum.value = String(from)
    minimum.dispatchEvent(new Event('input'))
    const shown = shownFiles()
    if (from > 0 || to < maximum)
      assert.ok(shown.every(files => files.some(file => Number.isFinite(file.triangles) && file.triangles >= from && file.triangles <= to)))
    return shown.length
  }
  const under3000 = shownBetween(0, 3000)
  assert.ok(under3000 > 0 && shownBetween(0, 1000) < under3000)
  const exact = Math.min(...counts.filter(count => count > 0))
  assert.ok(shownBetween(exact, exact) > 0, 'a model exactly at either bound passes')
  assert.equal(Number(lower.value), exact)
  assert.equal(Number(upper.value), exact)
  const unchanged = shownFiles().length
  minimum.value = ''
  minimum.dispatchEvent(new Event('input'))
  assert.equal(shownFiles().length, unchanged, 'an incomplete number keeps the last valid range')
  lower.value = String(maximum)
  lower.dispatchEvent(new Event('input'))
  assert.equal(Number(lower.value), exact, 'dragging cannot cross the upper bound')
  upper.value = String(maximum)
  upper.dispatchEvent(new Event('input'))
  lower.value = '0'
  lower.dispatchEvent(new Event('input'))
  assert.equal(shownFiles().length, all, 'moving both handles back restores the entire list')
  assert.equal(Number(limit.value), maximum, 'handles and precise fields stay synchronized')
  const shownWhen = value => {
    const radio = choices.find(choice => choice.value === value)
    radio.checked = true
    for (const choice of choices) if (choice !== radio) choice.checked = false
    radio.dispatchEvent(new Event('change'))
    return shownFiles()
  }
  const gameReady = shownWhen('ready')
  assert.ok(gameReady.length > 0 && gameReady.every(files => files.some(file => file.enemyReady)))
  const unready = shownWhen('unready')
  assert.ok(unready.length > 0 && unready.every(files => files.some(file => file.enemyReady === false)))
  shownBetween(500, 3000)
  assert.ok(shownFiles().every(files => files.some(file => file.enemyReady === false && file.triangles >= 500 && file.triangles <= 3000)),
    'one and the same file must pass the range and readiness')
  shownBetween(0, maximum)
  assert.equal(shownWhen('').length, all)
})

test('3D soldiers, machines on the ground and planes each share one frame, so they compare; 2D ones keep their scale, and the rest are too unlike', async() => {
  const { soldier, machine, plane } = scales.frames3D
  const frame = id => {
    const kind = kinds.find(({ stories }) => stories.some(story => story.id === id))
    return frameOf(kind, kind.stories.find(story => story.id === id))
  }
  const expected = { 'opel-blitz-sanitet-3d': machine, 'hotchkiss-h35-3d': machine,
    'flak-18': machine, 'minobacac-81-3d': machine, 'bf-110-3d': plane, 'il-2-3d': plane, 'lovac-bf-109-3d': plane,
    'ju-88-3d': plane, 'ju-87-lowpoly-3d': plane, 'bombarder-b-24-3d': plane, 'junkers-ju-52-model': plane,
    'vagon-br52': machine, 'vagon-narrow-boxcar': machine, 'partizanski-tenk': undefined }
  for (const [id, box] of Object.entries(expected)) assert.equal(frame(id), box, id)
  const soldiers = kinds.find(kind => kind.id === 'drugi-svetski-rat-3d')
  const { vehiclePages } = await import('/catalog/vehicleGroups.js')
  assert.ok(soldiers.stories.every(story => vehiclePages.includes(story.catalogGroup?.[0]) || frameOf(soldiers, story) === soldier))
})

test('every soldier who can hold a gun in both hands has the same gun setting, the worker too', async() => {
  const { ww2 } = await import('/catalog/stories/characters3d.js')
  const armed = ww2.filter(story => story.block?.description?.twoHandedWeapon || story.weapons?.some(({ value }) => value?.model?.hold))
  const settings = new Set(armed.map(story => story.tuning?.find(({ id }) => id === 'oruzje')))
  assert.ok(armed.some(({ name }) => name === 'Radnik'))
  assert.equal(settings.size, 1)
  assert.ok(!settings.has(undefined))
})
