import { test } from 'node:test'
import assert from 'node:assert/strict'
import { requestModel, loadedModel } from '/core3d/assets/models.js'

test('importing a character module loads no model; using it before its load says what to await', async() => {
  const { model, description } = await import('/core3d/actor/derived/ww2/Worker.js')
  const { default: makeCharacter } = await import('/core3d/actor/characters/makeCharacter.js')

  assert.throws(() => loadedModel(model), /await requestModel\(\) in init\(\)/)
  assert.throws(() => makeCharacter(description), /before it has loaded/)
})

test('requests for the same model while it loads share one load', async() => {
  const model = { prefix: 'character/test/', file: 'shared.fbx' }
  const first = requestModel(model)
  const second = requestModel({ ...model })
  assert.equal(first, second)
  await first.catch(() => {}) // there is no model file in the unit tests
})

test('a failed load is forgotten, so the next request tries again', async() => {
  const model = { file: 'broken.unknown' }
  const first = requestModel(model)
  await assert.rejects(first, /Unknown file extension/)
  const second = requestModel(model)
  assert.notEqual(second, first)
  await assert.rejects(second, /Unknown file extension/)
})

test('one file prepared at two sizes is two models', async() => {
  const small = requestModel({ file: 'item/test.fbx', size: 1 })
  const large = requestModel({ size: 2, file: 'item/test.fbx' })
  assert.notEqual(small, large)
  assert.equal(requestModel({ size: 1, file: 'item/test.fbx' }), small, 'the order of the fields does not matter')
  await Promise.allSettled([small, large])
})

test('every aircraft module loads nothing when imported and names the models it needs', async() => {
  const { default: makeWarplane } = await import('/core3d/actor/aircraft/makeWarplane.js')
  for (const name of ['Liberator', 'FlyingFortress', 'Mitchell', 'Beaufighter', 'Messerschmitt', 'Spitfire']) {
    const { models, description } = await import(`/core3d/actor/aircraft/${name}.js`)
    assert.ok(models.length >= 1, name)
    assert.throws(() => makeWarplane(description), /before it has loaded/, name)
  }
})

/** The list a `requestModels([` at `start` of `text` awaits, to its own closing bracket: one inside, as of `modelsOf([...])`, does not end it. */
function preloadList(text, start) {
  const open = text.indexOf('[', start)
  let depth = 0
  for (let at = open; at < text.length; at++) {
    depth += { '[': 1, ']': -1 }[text[at]] ?? 0
    if (!depth) return text.slice(open + 1, at)
  }
  return text.slice(open + 1)
}

test('every game entry point waits for its model modules, including scene parts that re-export their models', async() => {
  const { readdirSync, readFileSync, statSync } = await import('node:fs')
  const { basename, dirname, join, relative, resolve } = await import('node:path')
  const root = process.cwd()
  const walk = dir => readdirSync(dir).flatMap(name => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? walk(path) : path.endsWith('.js') ? [path] : []
  })
  const sceneFiles = walk(join(root, 'scenes'))
  const describes = new Set([...walk(join(root, 'core3d')), ...sceneFiles]
    .filter(path => /^export (?:const models\b|\{\s*models\s*\})/m.test(readFileSync(path, 'utf8')))
    .map(path => '/' + relative(root, path).replaceAll('\\', '/')))

  const problems = []
  // Parts use prepared models synchronously; the game's entry point owns the awaited preload.
  // The actual scene tests construct those parts after init, so a missing model still fails at runtime.
  for (const file of sceneFiles.filter(path => basename(path) === 'Main.js')) {
    const text = readFileSync(file, 'utf8')
    // what its preloads list; a character of a module may come in through `modelsOf` its trimmed description
    const requested = [...text.matchAll(/requestModels\(\[/g)].map(({ index }) => preloadList(text, index)).join(' ')
    const imports = [...text.matchAll(/^import (.+?) from '([^']+)'/gm)]
      .filter(([, , imported]) => imported.startsWith('/') || imported.startsWith('.'))
      .map(([, clause, imported]) => [clause, imported.startsWith('/') ? imported
        : '/' + relative(root, resolve(dirname(file), imported)).replaceAll('\\', '/')])
    // a scene part whose awaited `models` gather those of the modules it imports, as the enemies of a level
    const gathered = new Set(imports.filter(([clause, path]) => path.startsWith('/scenes/')
      && new RegExp(`\\b${clause.match(/models as (\w+)/)?.[1]}\\b`).test(requested))
      .flatMap(([, path]) => [...readFileSync(join(root, path), 'utf8').matchAll(/^import .+? from '(\/core3d\/[^']+)'/gm)])
      .map(([, path]) => path))
    for (const [clause, path] of imports) {
      if (!describes.has(path) || gathered.has(path)) continue
      // its models by their alias, or what it names in the list, as `modelsOf` some of its kinds or one kind's model
      const alias = clause.match(/models as (\w+)/)?.[1]
      const names = [...clause.matchAll(/\b(?:as\s+)?(\w+)\b/g)].map(([, name]) => name)
        .filter(name => !['as', 'import', 'default'].includes(name))
      const awaited = alias ? new RegExp(`\\b${alias}\\b`).test(requested)
        : /\bdescription\b|\bgrenadier\b/.test(clause) && /\bmodelsOf\(/.test(requested)
          || names.some(name => name !== 'description' && new RegExp(`\\b${name}\\b`).test(requested))
      // what only dresses a figure loaded through another's description, or picks its face, loads no model of its own
      const dresses = names.every(name => /^dress|Faces$/.test(name))
      // a scene part laid out in pieces, each of which loads its own models through buildNear and buildRest
      const inPieces = path.startsWith('/scenes/') && names.some(name => /^lay[A-Z]/.test(name)) && /\bbuildNear\(/.test(text)
      // These scenes copy the low-poly body into role-specific descriptions. Their awaited aggregates preserve
      // each role's clip dictionary; requesting the untrimmed module would load extra clips.
      const lowpolyAggregate = path === '/core3d/actor/derived/ww2/GermanLowpoly.js' && (
        relative(root, file).replaceAll('\\', '/') === 'scenes/crveni-krst/Main.js'
          && requested.includes('modelsOf(soldiers)') && text.includes('model: { ...lowpolyGerman, animDict: description.model.animDict }')
        || relative(root, file).replaceAll('\\', '/') === 'scenes/drvar/Main.js'
          && requested.includes('coverSoldierModels') && text.includes('const coverSoldierModels = coverModelsOf(coverSoldiers.german)')
          && text.includes('file: lowpolyGerman.file'))
      if (!awaited && !dresses && !inPieces && !lowpolyAggregate) problems.push(`${relative(root, file)} uses ${path} without requestModels`)
    }
    for (const [, path] of text.matchAll(/await import\(['`](\/core3d\/[^'`$]+(?:\$\{\w+\})?[^'`]*)['`]\)/g))
      if ([...describes].some(known => new RegExp('^' + path.replace(/\$\{\w+\}/, '\\w+') + '$').test(known))
        && !/requestModels/.test(text)) problems.push(`${relative(root, file)} imports ${path} without requestModels`)
  }
  assert.deepEqual(problems, [])
})

test('no module loads a model when it is imported', async() => {
  const { readdirSync, readFileSync, statSync } = await import('node:fs')
  const { join, relative } = await import('node:path')
  const root = process.cwd()
  const walk = dir => readdirSync(dir).flatMap(name => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? walk(path) : path.endsWith('.js') ? [path] : []
  })
  const loadingOnImport = ['core', 'core3d', 'scenes', 'ui']
    .flatMap(dir => walk(join(root, dir)))
    .filter(path => /^(export )?(const \w+ = )?await (loadModel|requestModels?)\(/m.test(readFileSync(path, 'utf8')))
    .map(path => relative(root, path).replaceAll('\\', '/'))
  assert.deepEqual(loadingOnImport, [])
})

test('once a game has asked for its models, those only the games before it asked for are forgotten', async() => {
  const { gameOpening, gameOpened } = await import('/core/sharedCaches.js')
  const kept = { file: 'kept.unknown-kind' }, left = { file: 'left.unknown-kind' }
  gameOpening()
  const keptLoad = requestModel(kept), leftLoad = requestModel(left)
  gameOpened()
  gameOpening()
  assert.equal(requestModel(kept), keptLoad, 'the next game shares a model it asks for again')
  gameOpened()
  assert.equal(requestModel(kept), keptLoad)
  assert.notEqual(requestModel(left), leftLoad, 'a model no game asked for since loads again')
  await Promise.allSettled([keptLoad, leftLoad, requestModel(left)])
})
