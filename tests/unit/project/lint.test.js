import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ESLint } from 'eslint'

const eslint = new ESLint()

/** Lints code as if it were a game file, and returns the messages of the restricted syntax: timers and clocks. */
async function syntaxProblems(code, filePath = 'scenes/example/Main.js') {
  const [result] = await eslint.lintText(code, { filePath })
  return result.messages.filter(message => message.ruleId === 'no-restricted-syntax')
}

test('a timer scheduled inside update() is reported', async() => {
  const problems = await syntaxProblems(`
export default class Game {
  update() {
    if (this.player.dead) setTimeout(() => this.defeat(), 2500)
  }
}
`)
  assert.equal(problems.length, 1)
  assert.equal(problems[0].severity, 2)
  assert.match(problems[0].message, /each frame/)
})

test('a browser timer outside update() is reported, pointing to the game clock', async() => {
  const problems = await syntaxProblems(`
export default class Game {
  enterAttack() {
    setTimeout(() => this.hit(), 200)
  }
}
`)
  assert.equal(problems.length, 1)
  assert.match(problems[0].message, /after\(\) of the session scopes/)
})

test('a delayed action on the game clock is allowed', async() => {
  const problems = await syntaxProblems(`
export default class Game {
  enterAttack() {
    this.session.gameplay.after(.2, () => this.hit())
  }
}
`)
  assert.deepEqual(problems, [])
})

test('an interval in game code is reported', async() => {
  for (const code of ['setInterval(() => {}, 3000)', 'window.setInterval(() => {}, 3000)']) {
    const problems = await syntaxProblems(code, 'core3d/example.js')
    assert.equal(problems.length, 1, code)
    assert.match(problems[0].message, /pause/)
  }
})

test('the timer rules do not apply to tests', async() => {
  assert.deepEqual(await syntaxProblems('setInterval(() => {}, 3000)', 'tests/unit/example.test.js'), [])
})

test('wall-clock time in game code is reported', async() => {
  for (const code of ['const start = Date.now()', 'const start = performance.now()', 'const today = new Date()']) {
    const problems = await syntaxProblems(code, 'core/example.js')
    assert.equal(problems.length, 1, code)
    assert.match(problems[0].message, /Wall-clock/)
  }
})

/** Lints code as if it were a file of the shared rules, and returns the import boundary messages. */
async function importProblems(code, filePath = 'core/gameplay/Example.js') {
  const [result] = await eslint.lintText(code, { filePath })
  return result.messages.filter(message => message.ruleId === 'no-restricted-imports')
}

test('the shared rules and runtime may import each other but not games, the page or rendering', async() => {
  assert.deepEqual(await importProblems('import GameClock from \'../runtime/GameClock.js\''), [])
  for (const source of ['/scenes/vis/Main.js', '/ui/UI.js', '/core/io/audio/SoundSource.js', 'three'])
    assert.equal((await importProblems(`import x from '${source}'`, 'core/runtime/Example.js')).length, 1, source)
  assert.deepEqual(await importProblems('import x from \'/ui/UI.js\'', 'core/actor/Example.js'), [], 'other folders are not bound')
})

test('each layer imports only from lower layers', async() => {
  const allowed = [
    ['core/actor/Example.js', '/ui/UI.js'],
    ['core/actor/Example.js', '../io/keys.js'],
    ['core/io/Example.js', '/core/utils/math.js'],
    ['ui/Example.js', '/core/io/keys.js'],
    ['ui/Example.js', '../core/io/audio/SoundSource.js'],
    ['core3d/actor/Example.js', '/core/utils/math.js'],
    ['core3d/actor/Example.js', '/ui/styles.js'],
  ]
  for (const [file, source] of allowed)
    assert.deepEqual(await importProblems(`import x from '${source}'`, file), [], `${file} -> ${source}`)

  const forbidden = [
    ['core/utils/math.js', '/core3d/helpers.js'],
    ['core/actor/Example.js', '../../../core3d/helpers.js'],
    ['core/io/Example.js', '/ui/UI.js'],
    ['core/io/Example.js', '../../../ui/styles.js'],
    ['ui/Example.js', '/core3d/helpers.js'],
    ['ui/Example.js', '/core/Scene.js'],
    ['ui/Example.js', '../core/actor/sprites/GameObject2D.js'],
  ]
  for (const [file, source] of forbidden)
    assert.equal((await importProblems(`import x from '${source}'`, file)).length, 1, `${file} -> ${source}`)
})

/** Lints code as if it were the file `filePath`, and returns the messages of the boundaries between games. */
async function gameProblems(code, filePath) {
  const [result] = await eslint.lintText(code, { filePath })
  return result.messages.filter(message => message.ruleId === 'project/game-boundaries')
}

test('a game imports shared code and its own folder, by any path that resolves there', async() => {
  for (const [file, source] of [
    ['scenes/rajlovac/Main.js', './Comrade.js'],
    ['scenes/rajlovac/Main.js', '/scenes/rajlovac/Comrade.js'],
    ['scenes/rajlovac/Main.js', '/scenes/texts.js'],
    ['scenes/rajlovac/Main.js', '../texts.js'],
    ['scenes/rajlovac/Main.js', '/core/gameplay/Streets.js'],
    ['scenes/rajlovac/sub1/Example.js', '../sub2/Example.js'],
    ['scenes/rajlovac/sub1/Example.js', '../../rajlovac/Comrade.js'],
  ]) {
    assert.deepEqual(await gameProblems(`import x from '${source}'`, file), [], `${file} -> ${source}`)
    assert.deepEqual(await gameProblems(`import('${source}')`, file), [], `${file} -> import(${source})`)
  }
})

test('a game does not import, re-export or load another game', async() => {
  for (const code of [
    'import x from \'/scenes/drvar/town.js\'',
    'import x from \'../drvar/town.js\'',
    'export { default } from \'../drvar/town.js\'',
    'export * from \'/scenes/drvar/town.js\'',
    'import(\'/scenes/drvar/town.js\')',
    'import(`../drvar/town.js`)',
  ]) {
    const problems = await gameProblems(code, 'scenes/rajlovac/Main.js')
    assert.equal(problems.length, 1, code)
    assert.match(problems[0].message, /another game \(drvar\)/)
  }
  assert.equal((await gameProblems('import x from \'../../drvar/town.js\'', 'scenes/rajlovac/sub/Example.js')).length, 1)
})

test('shared code and the catalog import no game, while the scene manager loads the one chosen', async() => {
  for (const [file, code] of [
    ['core/Example.js', 'import x from \'/scenes/vis/Main.js\''],
    ['core3d/actor/Example.js', 'import x from \'../../scenes/vis/Main.js\''],
    ['core3d/Example.js', 'import(\'/scenes/vis/Main.js\')'],
    ['ui/Example.js', 'export * from \'/scenes/vis/startScreen.js\''],
    ['catalog/Example.js', 'import(\'/scenes/vis/Main.js\')'],
  ]) {
    const problems = await gameProblems(code, file)
    assert.equal(problems.length, 1, `${file}: ${code}`)
    assert.match(problems[0].message, /do not import a game \(vis\)/)
  }
  assert.deepEqual(await gameProblems('import(\'/core3d/Particles.js\')', 'core3d/Example.js'), [])
  // a path made while the game runs is not known while linting
  assert.deepEqual(await gameProblems('const load = path => import(`/scenes/${path}/Main.js`)', 'scenes/SceneManager.js'), [])
})

test('the shared runtime does not import the list of games', async() => {
  for (const source of ['../../games.js', '/games.js'])
    assert.equal((await importProblems(`import games from '${source}'`, 'core/runtime/Example.js')).length, 1, source)
})
