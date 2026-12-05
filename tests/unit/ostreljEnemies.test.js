import { test } from 'node:test'
import assert from 'node:assert/strict'
import { meshModel as lowpoly } from '/core3d/actor/derived/ww2/GermanLowpoly.js'
import { meshModel as simpleChetnik, subaraModel } from '/core3d/actor/derived/ww2/ChetnikLowpoly.js'
import { bombers, models, soldiers } from '/scenes/ostrelj/enemies.js'

test('every enemy at Oštrelj, seen only from the train, is a simple figure and none loads a detailed one', () => {
  const simple = [lowpoly.file, simpleChetnik.file, subaraModel.file]
  const figures = [...Object.values(soldiers), ...Object.values(bombers).map(bomber => bomber.description)]
  for (const { model } of figures) assert.ok(simple.includes(model.file), model.file)
  const figureFiles = models.map(({ file }) => file).filter(file => file.endsWith('model.fbx') || file.endsWith('subara.fbx'))
  assert.deepEqual([...new Set(figureFiles)].filter(file => !simple.includes(file)), [])
})
