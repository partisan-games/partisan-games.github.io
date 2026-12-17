import { test } from 'node:test'
import assert from 'node:assert/strict'
import { texts } from '/scenes/texts.js'
import { maxReportLength } from '/ui/Report.js'
import { maxGoalLength } from '/ui/UI.js'

test('no game\'s start report is longer than its paper holds', () => {
  const long = Object.entries(texts).filter(([, { report }]) => report?.length > maxReportLength)
    .map(([game, { report }]) => `${game}: ${report.length}`)
  assert.deepEqual(long, [])
})

test('no game\'s goal on the start screen is longer than the owner allows', () => {
  const long = Object.entries(texts).filter(([, { goal }]) => goal?.length > maxGoalLength)
    .map(([game, { goal }]) => `${game}: ${goal.length}`)
  assert.deepEqual(long, [])
})
