import { test } from 'node:test'
import assert from 'node:assert/strict'
import withDefaultLook from '/core/actor/withDefaultLook.js'

test('a look no longer there falls back to the default, while the looks there and their list stay as they are', () => {
  const looks = withDefaultLook({ plain: { name: 'Osnovna' }, brown: { name: 'Braon' } }, 'plain')
  assert.equal(looks.brown.name, 'Braon')
  assert.equal(looks.removed.name, 'Osnovna')
  assert.equal(looks.gone, looks.plain)
  assert.deepEqual(Object.keys(looks), ['plain', 'brown'])
  assert.equal(Object.values(looks).length, 2)
  assert.equal(typeof looks.hasOwnProperty, 'function')
  assert.throws(() => withDefaultLook({ plain: {} }, 'missing'), /No default look missing/)
})
