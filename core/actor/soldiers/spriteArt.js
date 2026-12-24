import { germanM43 } from './uniforms.js'
import { gunSounds } from '/core/actor/gunSounds.js'

/** Measurements of the art, kept by hand. */
export default {
  'rifleman': {
    uniform: germanM43, firearm: 'mp40',
    view: 'side', src: 'game-ready/vojnici/nemacki-strelac-sprites.webp', width: 240, height: 228, gutter: 4,
    anchor: { x: 124, y: 211 }, bounds: [62, 31, 186, 211], sound: gunSounds.rifle.shot,
    clips: {
      aim: { row: 0, ms: [350, 350, 350, 350], loop: true },
      attack: { row: 0, frameColumns: [4, 5, 6, 7], ms: [80, 80, 80, 80], muzzle: { x: 192, y: 91 } },
      dead: { row: 1, ms: [160, 160, 160, 160] },
      idle: { row: 1, frameColumns: [4, 5, 6, 7], ms: [400, 400, 400, 400], loop: true },
      walk: { row: 2, ms: [200, 200, 200, 200], loop: true },
      raisedAttack: { row: 2, frameColumns: [4, 5, 6, 7], ms: [80, 80, 80, 80], muzzle: { x: 150, y: 21 } },
      reload: { row: 3, ms: [160, 160, 180, 220, 220, 220, 220, 220] },
      hit: { row: 4, ms: [80, 80, 80, 80] },
    },
  },
  'opel-blitz': {
    'src': 'game-ready/kamioni/opel-blitz-sprites.webp',
    'frame': {
      'width': 320,
      'height': 160
    },
    'columns': 4,
    'anchor': {
      'x': 160,
      'y': 148
    },
    'body': [
      16,
      8,
      305,
      149
    ],
    'clips': {
      'idle': {
        'row': 0,
        'frameCount': 4,
        'seconds': 1.4,
        'loop': true
      },
      'drive': {
        'row': 1,
        'frameCount': 4,
        'seconds': 0.64,
        'loop': true
      }
    }
  },
  'opel-blitz-legion': {
    'src': 'game-ready/kamioni/opel-blitz-legion-sprites.webp',
    'frame': {
      'width': 320,
      'height': 160
    },
    'columns': 4,
    'anchor': {
      'x': 160,
      'y': 148
    },
    'body': [
      14,
      8,
      305,
      150
    ],
    'clips': {
      'idle': {
        'row': 0,
        'frameCount': 4,
        'seconds': 1.4,
        'loop': true
      },
      'drive': {
        'row': 1,
        'frameCount': 4,
        'seconds': 0.64,
        'loop': true
      }
    }
  },
  'hummel': {
    gutter: 4,
    'src': 'game-ready/tenkovi/hummel-sprites.webp',
    'frame': {
      'width': 320,
      'height': 160
    },
    'columns': 4,
    'anchor': {
      'x': 160,
      'y': 148
    },
    'body': [
      11,
      10,
      309,
      148
    ],
    'clips': {
      'idle': {
        'row': 0,
        'frameCount': 1,
        'seconds': 1.4,
        'loop': true
      },
      'drive': {
        'row': 1,
        'frameCount': 4,
        'seconds': 0.64,
        'loop': true
      }
    }
  },
  'bp42': {
    'src': 'game-ready/vozovi/bp42-sprites.webp',
    'frame': {
      'width': 576,
      'height': 256
    },
    'columns': 4,
    'anchor': {
      'x': 288,
      'y': 232
    },
    'body': [
      10,
      21,
      568,
      233
    ],
    'clips': {
      'idle': {
        'row': 0,
        'frameCount': 1,
        'seconds': 1.4,
        'loop': true
      },
      'drive': {
        'row': 1,
        'frameCount': 4,
        'seconds': 0.64,
        'loop': true
      }
    }
  },
  'muzzle-flash': {
    'src': 'game-ready/efekti/plamen-pucnja-sprites.webp',
    'frame': {
      'width': 48,
      'height': 48
    },
    'columns': 4,
    'anchor': {
      'x': 12,
      'y': 24
    },
    'body': [
      5,
      10,
      25,
      35
    ],
    'clips': {
      'fire': {
        'row': 0,
        'frameCount': 4,
        'seconds': 0.24,
        'loop': false
      }
    }
  }
}
