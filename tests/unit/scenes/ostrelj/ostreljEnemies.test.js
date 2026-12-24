import { test } from 'node:test'
import assert from 'node:assert/strict'
import { meshModel as lowpoly } from '/core3d/actor/derived/ww2/GermanLowpoly.js'
import { headwearModel, meshModel as simpleChetnik } from '/core3d/actor/derived/ww2/ChetnikLowpoly.js'
import { bombers, models, modelsOf, soldiers } from '/scenes/ostrelj/enemies.js'

test('every enemy at Oštrelj, seen only from the train, is a simple figure and none loads a detailed one', () => {
  const simple = [lowpoly.file, simpleChetnik.file]
  const figures = [...Object.values(soldiers), ...Object.values(bombers).map(bomber => bomber.description)]
  for (const { model } of figures) assert.ok(simple.includes(model.file), model.file)
  const figureFiles = models.map(({ file }) => file).filter(file => !file.startsWith('weapon/') && file.endsWith('model.fbx'))
  assert.deepEqual([...new Set(figureFiles)].filter(file => !simple.includes(file)), [])
  for (const man of [{ soldier: 'chetnik' }, { soldier: 'chetnikNest' }, { bomber: 'chetnik' }])
    assert.deepEqual(modelsOf(man).filter(model => model === headwearModel || model.file === simpleChetnik.file)
      .map(({ file }) => file), [simpleChetnik.file, headwearModel.file])
  assert.equal(modelsOf({ soldier: 'german' }).includes(headwearModel), false)
})

test('the Chetnik at Oštrelj is the simple German body, its helmet off, not a second body (owner)', () => {
  assert.equal(simpleChetnik.file, lowpoly.file)
  const files = new Set(models.map(({ file }) => file).filter(file => !file.startsWith('weapon/') && file.endsWith('model.fbx')))
  assert.deepEqual([...files], [lowpoly.file])
})
