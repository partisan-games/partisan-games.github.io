import { test } from 'node:test'
import assert from 'node:assert/strict'
import { texts } from '/scenes/texts.js'
import { maxReportLength } from '/ui/Report.js'

test('no game\'s start report is longer than its paper holds', () => {
  const long = Object.entries(texts).filter(([, { report }]) => report?.length > maxReportLength)
    .map(([game, { report }]) => `${game}: ${report.length}`)
  assert.deepEqual(long, [])
})
