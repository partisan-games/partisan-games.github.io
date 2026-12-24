import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
/** The folders shared by every game, which load none: a game is loaded only by scenes/SceneManager.js. */
const shared = ['core', 'core3d', 'ui', 'catalog']

/** A file's path from the project root, with forward slashes. */
const fromRoot = path => relative(root, path).split(sep).join('/')
/** The game a file belongs to, the folder of scenes/ it is in; null for shared code and the files at the root of scenes/. */
const gameOf = path => fromRoot(path).match(/^scenes\/([^/]+)\//)?.[1] ?? null

/** The path a module source names, when it is known while linting: a string, or a template without expressions. */
function sourcePath(source) {
  if (source?.type === 'Literal' && typeof source.value === 'string') return source.value
  if (source?.type === 'TemplateLiteral' && !source.expressions.length) return source.quasis[0].value.cooked
  return null
}

/**
 * A game imports its own folder and shared code, never another game, so changing one game cannot break another; shared
 * code and the catalog import no game. The module imported is found by its resolved path: a relative one from the
 * importing file's folder, a root-relative one from the project root.
 */
export default {
  meta: {
    type: 'problem',
    messages: {
      anotherGame: 'A game does not import another game ({{game}}): move what both use into core, core3d or ui.',
      sharedImportsGame: 'Shared code and the catalog do not import a game ({{game}}): scenes/SceneManager.js loads the one chosen; move what is needed next to the shared block.',
    },
    schema: [],
  },
  create(context) {
    const file = context.physicalFilename
    const ownGame = gameOf(file), folder = fromRoot(file).split('/')[0]
    const check = source => {
      const path = sourcePath(source)
      if (!path) return
      const target = path.startsWith('/') && !path.startsWith('//') ? join(root, path)
        : path.startsWith('.') ? resolve(dirname(file), path) : null
      const game = target && gameOf(target)
      if (!game || game === ownGame) return
      if (ownGame) context.report({ node: source, messageId: 'anotherGame', data: { game } })
      else if (shared.includes(folder)) context.report({ node: source, messageId: 'sharedImportsGame', data: { game } })
    }
    return {
      ImportDeclaration: node => check(node.source),
      ExportNamedDeclaration: node => check(node.source),
      ExportAllDeclaration: node => check(node.source),
      ImportExpression: node => check(node.source),
    }
  },
}
