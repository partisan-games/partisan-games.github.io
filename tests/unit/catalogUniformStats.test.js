import { before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createPageElements } from './helpers/dom.js'
import { selectedUniform, uniformRows } from '/catalog/uniformStats.js'
import { infoSection } from '/catalog/infoSection.js'
import { germanField, germanLateInfantry, germanParatrooper, partisanMixed, italianField, drvarParatrooper, germanBlueGrey, murgeInfantry, murgeMachineGunner } from '/core/actor/uniforms.js'
import { separateModels } from '/catalog/stories/catalogEntries.js'

before(() => createPageElements())
const uniformStats = (story, look) => infoSection(uniformRows(story, look))
const text = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')

test('uniform information uses the actor panel style and omits unknown unit and period', () => {
  const html = uniformStats({ art: { uniform: germanParatrooper } })
  assert.match(html, /Info/)
  assert.match(html, /class="catalog-stats"/)
  assert.match(text(html), /Rod Padobranske jedinice/)
  assert.doesNotMatch(html, /<dt>Jedinica|<dt>Period|500|Luftwaffe|Waffen/)
  assert.doesNotMatch(html, /Uzor|href=|UNIFORME.md/)
  assert.ok(germanParatrooper.reference, 'provenance stays internal')
  assert.equal(uniformStats({}), '')
  assert.equal(uniformStats({ uniform: {} }), '')
})

test('the selected outfit replaces the entire record without leaking a base unit', () => {
  const story = { uniform: { ...germanField, unit: 'Potvrđena jedinica osnovnog izgleda' } }
  assert.equal(selectedUniform(story, { uniform: partisanMixed }), partisanMixed)
  assert.doesNotMatch(uniformStats(story, { uniform: partisanMixed }), /Potvrđena jedinica/)
  assert.equal(uniformStats(story, { uniform: null }), '')
  assert.equal(selectedUniform(story, { value: { uniform: italianField } }), italianField)
  assert.equal(selectedUniform(story, { block: { description: { uniform: italianField } } }), italianField)
})

test('view and flattened model selections keep their own uniform, including explicit absence', () => {
  assert.equal(selectedUniform({ artViews: { front: { uniform: germanField } } }, { value: 'front' }), germanField)
  const stories = separateModels({ id: 'example', art: { uniform: germanField }, looks: [
    { id: 'civilian', name: 'Civil', uniform: null }, { id: 'italian', name: 'Italijan', uniform: italianField },
  ], create() {} })
  assert.equal(uniformStats(stories[0]), '')
  assert.equal(selectedUniform(stories[1]), italianField)
})

test('unit data is escaped while notes, period and source stay internal', () => {
  const html = uniformStats({ uniform: { name: '<Uniforma>', army: 'A & B', branch: 'Pešadija',
    unit: 'Primer jedinice', period: '1943–1944', note: 'Opis "uzora"', reference: { title: 'Izvor', href: '../docs/UNIFORME.md' } } })
  assert.match(html, /&lt;Uniforma&gt;/)
  assert.match(html, /A &amp; B/)
  assert.match(html, /Jedinica<\/dt><dd>Primer jedinice/)
  assert.doesNotMatch(html, /<dt>Period|1943–1944|<dt>Uzor|<dt>Napomena|Opis/)
  assert.doesNotMatch(html, /<Uniforma>/)
})

test('real 2D and 3D catalogue entries expose outfit metadata outside their gameplay bodies', async() => {
  const { default: kinds } = await import('/catalog/stories/index.js')
  const all = kinds.flatMap(kind => kind.stories)
  for (const id of ['nemacki-padobranac', 'nemacki-vojnik-3d', 'nemacki-mitraljezac-3d', 'bombas', 'bombas-2']) {
    const story = all.find(item => item.id === id)
    assert.ok(story, id)
    assert.ok(selectedUniform(story), id)
    assert.match(uniformStats(story), /Info/, id)
  }
  const { default: german } = await import('/core/actor/soldiers/frontEnemyArt.js')
  assert.equal(german.rifleman.uniform, germanLateInfantry)
  const { description } = await import('/core3d/actor/derived/ww2/GermanSoldier.js')
  assert.equal(selectedUniform({ block: { description } }), germanBlueGrey)
  const { ww2 } = await import('/catalog/stories/characters3d.js')
  const mixed = ww2.find(item => item.looks?.some(look => look.uniform === murgeInfantry))
  assert.ok(mixed, 'Jablanica infantry carries its historical unit')
  assert.equal(selectedUniform(mixed, mixed.looks[0]), murgeInfantry)
  assert.equal(selectedUniform(all.find(item => item.id === 'italijanski-strelac')), italianField)
  assert.equal(selectedUniform(all.find(item => item.id === 'nemacki-padobranac')), drvarParatrooper)
  const { parachutistLandingArt } = await import('/core3d/actor/soldiers/ParachutistSprite.js')
  assert.equal(parachutistLandingArt.uniform, drvarParatrooper)
  for (const id of ['partizan-3d', 'partizan-jednostavan-model-3d']) {
    const story = all.find(item => item.id === id)
    assert.ok(story.uniform.unit)
    for (const look of story.looks) assert.equal(selectedUniform(story, look).unit, story.uniform.unit)
  }
  assert.equal(selectedUniform(all.find(item => item.id === 'vojnik-3d-italian-vojnik-7')), murgeMachineGunner)
  const brka = all.find(item => item.id === 'borac-pokreta-otpora-3d-s-brkovima')
  assert.equal(selectedUniform(brka, brka.looks.find(look => look.id === 'logoras-petar')), null)
  for (const story of all) {
    assert.doesNotMatch(uniformStats(story), /<dt>Uzor/)
    for (const look of story.looks ?? []) assert.doesNotMatch(uniformStats(story, look), /<dt>Uzor/)
  }
})

test('the Info describes the selected clothes instead of repeating the base uniform', async() => {
  const { default: kinds } = await import('/catalog/stories/index.js')
  const stories = kinds.flatMap(kind => kind.stories)
  const outfit = (id, lookId) => {
    const story = stories.find(story => story.id === id)
    const look = story.looks.find(look => look.id === lookId)
    assert.ok(look, `${id}/${lookId}`)
    return text(uniformStats(story, look))
  }
  const original = outfit('nemacki-vojnik-3d', 'original')
  const pixel = outfit('nemacki-vojnik-3d', 'pixel-art')
  assert.match(original, /Plavosiva uniforma/)
  assert.doesNotMatch(original, /feldgrau/)
  assert.match(pixel, /feldgrau/)
  assert.match(original, /717/)
  assert.match(pixel, /717/)
  assert.match(outfit('partizan-3d', 'pixel-art'), /Maskirna bluza i braon pantalone/)
  assert.match(outfit('partizan-3d', 'strelac'), /Jednobojna vunena bluza/)
  assert.match(outfit('partizan-jednostavan-model-3d', 'smedji'), /Braon bluza, tamne pantalone/)
  assert.match(outfit('partizan-jednostavan-model-3d', 'zimski'), /Tamnomaslinasta bluza/)
  assert.match(outfit('sovjetski-partizan-3d', 'jugoslovenska'), /braon pantalone/)
  assert.match(outfit('sovjetski-partizan-3d', 'mitraljezac'), /teget pantalone/)
  assert.match(outfit('radnik-3d', 'sivi'), /Siva radnička košulja i tamne pantalone/)
  assert.match(outfit('radnik-3d', 'oker'), /Oker košulja/)
  const coat = outfit('vojnik-3d-italian-vojnik-2', 'italian-rifleCoat')
  assert.match(coat, /šinjel/)
  assert.match(coat, /259/)
  assert.doesNotMatch(outfit('vojnik-3d-italian-vojnik-1', 'italian-rifle'), /šinjel/)
})

test('every German actor and each of its appearances has a unit, with estimates disclosed', async() => {
  const { default: kinds } = await import('/catalog/stories/index.js')
  const { default: audit } = await import('../../docs/references/ww2-yu/jedinice-kataloga.json', { with: { type: 'json' } })
  const germanIds = audit.actors.filter(actor => actor.faction === 'Nemci').map(actor => actor.id)
  assert.ok(germanIds.length >= 17)
  const stories = kinds.flatMap(kind => kind.stories)
  for (const id of germanIds) {
    const story = stories.find(item => item.id === id)
    assert.ok(story, id)
    for (const look of story.looks?.length ? story.looks : [null]) {
      const uniform = selectedUniform(story, look)
      assert.ok(uniform?.unit, `${id}/${look?.id ?? 'default'}`)
      if (uniform.identification === 'estimated') assert.match(uniform.note, /Pretpostavljena pripadnost/)
    }
  }
})
