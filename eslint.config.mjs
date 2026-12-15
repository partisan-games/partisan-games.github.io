import globals from 'globals'

const lookBookOnly = 'A character in a game is a look of the look book: choose it by name with figureOf of /core3d/actor/looks/lookBook.js.'
/** The raw figures of the partisans, `names` of their looks' module, which only the look book dresses. */
const rawFigures = names => [{ name: '/core3d/actor/derived/ww2/partisanLooks.js', importNames: names, message: lookBookOnly }]

// browser timers caused bugs in games: they keep running through pause, game over and a switch to another game
const gameTimeOnly = [{
  selector: "MethodDefinition[key.name='update'] CallExpression[callee.name='setTimeout']",
  message: 'update() runs every frame, so this schedules a new timer each frame; count game time with dt instead.',
}, {
  selector: "CallExpression[callee.name='setTimeout']:not(MethodDefinition[key.name='update'] CallExpression)",
  message: 'A browser timer keeps running through pause and into the next game; use after() of the session scopes (this.session.gameplay or presentation) or of an actor clock.',
}, {
  selector: "CallExpression[callee.name='setInterval'], CallExpression[callee.property.name='setInterval']",
  message: 'An interval keeps running through pause and after the game ends; count game time with dt in update() instead.',
}, {
  selector: "CallExpression[callee.object.name=/^(Date|performance)$/][callee.property.name='now'], NewExpression[callee.name='Date']",
  message: 'Wall-clock time runs on through pause and after the game ends; count game time with dt or read the session clock.',
}]
/** A path to a character's model written in a game: it dresses a raw figure the look book does not know. */
const characterModelPath = {
  selector: 'Literal[value=/(^|\\W)character\\W/], TemplateElement[value.raw=/(^|\\W)character\\W/]',
  message: lookBookOnly,
}

export default [{
  ignores: ['libs/**', 'node_modules/**', 'test-results/**'],
}, {
  languageOptions: {
    globals: {
      ...globals.browser,
      ...globals.node,
    },

    ecmaVersion: 'latest',
    sourceType: 'module',

    parserOptions: {
      ecmaFeatures: {
        impliedStrict: true,
        jsx: true,
      },
    },
  },

  rules: {
    'array-callback-return': 'error',
    'no-constant-binary-expression': 'error',
    'no-promise-executor-return': 'error',
    'no-self-compare': 'error',
    'no-unmodified-loop-condition': 'error',
    'no-unsafe-optional-chaining': 'error',
    'array-bracket-spacing': ['warn', 'never'],
    'arrow-body-style': ['warn', 'as-needed'],
    'arrow-parens': ['warn', 'as-needed'],
    'arrow-spacing': 'warn',
    'block-scoped-var': 'error',
    'brace-style': ['warn', '1tbs'],

    'comma-spacing': ['warn', {
      before: false,
      after: true,
    }],

    'computed-property-spacing': ['warn', 'never'],
    'constructor-super': 'error',
    curly: ['warn', 'multi'],
    'dot-notation': 'warn',
    eqeqeq: ['error', 'always', { null: 'ignore' }],
    'getter-return': 'error',

    indent: ['warn', 2, {
      SwitchCase: 1,
    }],

    'key-spacing': ['warn', {
      afterColon: true,
    }],

    'keyword-spacing': 'warn',
    'no-class-assign': ['error'],
    'no-cond-assign': 'error',
    'no-const-assign': 'error',
    'no-dupe-args': 'error',
    'no-dupe-class-members': 'error',
    'no-dupe-keys': 'error',
    'no-duplicate-imports': 'error',
    'no-else-return': 'error',
    'no-global-assign': 'error',
    'no-invalid-this': 'error',

    'no-multi-spaces': ['warn', {
      ignoreEOLComments: true,
    }],

    'no-multiple-empty-lines': ['warn', {
      max: 1,
      maxEOF: 1,
    }],

    'no-param-reassign': 'warn',
    'no-redeclare': 'error',
    'no-return-assign': ['warn', 'always'],
    'no-shadow-restricted-names': 'error',
    'no-this-before-super': 'error',
    'no-trailing-spaces': 'warn',
    'no-undef': 'error',
    'no-unexpected-multiline': 'error',
    'no-unneeded-ternary': 'warn',
    'no-unreachable': 'error',
    'no-unused-private-class-members': 'warn',

    'no-unused-vars': ['error', {
      args: 'after-used',
    }],

    'no-use-before-define': ['error', {
      functions: false,
    }],

    'no-useless-constructor': 'warn',
    'no-useless-rename': 'error',
    'no-var': 'error',
    'object-curly-spacing': ['warn', 'always'],
    'object-shorthand': 'warn',
    'operator-assignment': ['warn', 'always'],
    'prefer-arrow-callback': 'warn',

    'prefer-const': ['warn', {
      ignoreReadBeforeAssign: true,
    }],

    'prefer-destructuring': ['warn', {
      object: true,
      array: false,
    }],

    'prefer-spread': 'error',
    quotes: ['warn', 'single', { avoidEscape: true }],

    semi: ['warn', 'never', {
      beforeStatementContinuationChars: 'always',
    }],

    'semi-spacing': ['warn', {
      before: false,
      after: true,
    }],

    'space-before-blocks': 'warn',
    'space-before-function-paren': ['warn', 'never'],
    'space-in-parens': ['warn', 'never'],
    'space-infix-ops': 'warn',
    'spaced-comment': ['warn', 'always'],
    'vars-on-top': 'error',

    yoda: ['error', 'never', {
      exceptRange: true,
    }],
  },
}, {
  files: ['core/**/*.js', 'core3d/**/*.js', 'scenes/**/*.js'],
  rules: {
    'no-restricted-syntax': ['error', ...gameTimeOnly],
  },
}, {
  // layers, lowest first: core/runtime, core/gameplay and core/collision, core/io, ui, core, core3d, scenes; a module imports only from lower layers
  files: ['core/**/*.js'],
  rules: {
    'no-restricted-imports': ['error', {
      patterns: [{
        regex: '(^|/)(core3d|scenes)/',
        message: 'core is the 2D and shared base: it does not import 3D code or games.',
      }],
    }],
  },
}, {
  files: ['core/io/**/*.js'],
  rules: {
    'no-restricted-imports': ['error', {
      patterns: [{
        regex: '(^|/)(ui|core3d|scenes)/',
        message: 'core/io sits below the UI and the engine: it does not import ui, 3D code or games.',
      }],
    }],
  },
}, {
  files: ['ui/**/*.js'],
  rules: {
    'no-restricted-imports': ['error', {
      patterns: [{
        regex: '(^|/)(core3d|scenes)/|(^|/)core/(?!io/)',
        message: 'ui sits below the engine: it imports only core/io, not scenes, 3D code or games.',
      }],
    }],
  },
}, {
  files: ['core3d/**/*.js'],
  rules: {
    'no-restricted-imports': ['error', {
      patterns: [{
        regex: '(^|/)scenes/',
        message: 'core3d is shared by every 3D game: it does not import games.',
      }],
    }],
  },
}, {
  // a story shows a library block alone: what it needs, as its art and settings, lives with the block, not in a game
  files: ['catalog/**/*.js'],
  rules: {
    'no-restricted-imports': ['error', {
      patterns: [{
        regex: '(^|/)scenes/',
        message: 'A story shows a block of the library: it does not import games; move what it needs next to the block.',
      }],
      paths: rawFigures(['variants', 'resistanceFighterModel', 'lowpoly', 'riflemanModel', 'infantryModels']),
    }],
  },
}, {
  // a game dresses a character only in a look of the look book, so a look dropped from the catalogue is gone everywhere
  files: ['scenes/**/*.js'],
  rules: {
    'no-restricted-imports': ['error', {
      paths: [...rawFigures(['variants', 'regular', 'resistanceFighterModel', 'lowpoly', 'riflemanModel', 'infantryModels']),
        { name: '/core3d/actor/derived/ww2/Partisan.js', importNames: ['partisanModel'], message: lookBookOnly }],
    }],
    // the rule of every game's time, with the path of a character's model, as a later rule of a file replaces an earlier one
    'no-restricted-syntax': ['error', ...gameTimeOnly, characterModelPath],
  },
}, {
  // the rules, the runtime and collision geometry are plain logic that every game shares: they must not reach into games, the page or rendering
  files: ['core/gameplay/**/*.js', 'core/runtime/**/*.js', 'core/collision/**/*.js'],
  rules: {
    'no-restricted-imports': ['error', {
      patterns: [{
        regex: '^(/|three)',
        message: 'core/gameplay, core/runtime and core/collision import only each other and data, by relative path: no games, page, rendering or io.',
      }, {
        // a relative path must not climb out of the three pure folders either
        regex: '^\.\.?/(.*/)?((io|actor|objects|utils|ui|core3d|scenes|libs|config)(/|\.js$)|(Scene|Scene2D|Scene3D|Renderer2D|World|GameLoop|PausePolicy|constants|Vector)\.js$)',
        message: 'core/gameplay, core/runtime and core/collision import only each other: no io, actors, rendering, scenes or page.',
      }],
    }],
    'no-restricted-globals': ['error', ...['window', 'document', 'screen', 'Image', 'localStorage'].map(name => ({
      name, message: 'Pure rules and bodies get everything as options; they never read the page.',
    }))],
  },
}]
