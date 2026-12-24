import { test } from 'node:test'
import assert from 'node:assert/strict'
import { importMapDifferences, importMapOf, mapped } from '/scripts/importMap.js'

const home = { three: '/libs/three/build/three.module.min.js', 'three/': '/libs/three/' }

test('a page whose import map maps the same specifiers to the same paths differs in nothing', () => {
  assert.deepEqual(importMapDifferences(home, { ...home }), [])
})

test('a page that maps a specifier of the home page to another path is told which', () => {
  assert.deepEqual(importMapDifferences(home, { ...home, three: '/libs/three/build/three.module.js' }),
    ['maps "three" to /libs/three/build/three.module.js, not /libs/three/build/three.module.min.js'])
  assert.deepEqual(importMapDifferences(home, { three: home.three, extra: '/x.js' }), ['lacks "three/"', 'adds "extra"'])
})

test('a specifier is mapped by its own key, or else by the longest folder key it starts with', () => {
  const map = importMapOf(`<script type="importmap">{ "imports": ${JSON.stringify({ ...home, 'three/addons/': '/addons/' })} }</script>`)
  assert.equal(mapped('three', map), home.three)
  assert.equal(mapped('three/examples/jsm/loaders/GLTFLoader.js', map), '/libs/three/examples/jsm/loaders/GLTFLoader.js')
  assert.equal(mapped('three/addons/x.js', map), '/addons/x.js')
  assert.equal(mapped('chroma', map), null)
  assert.equal(importMapOf('<html></html>'), null)
})
