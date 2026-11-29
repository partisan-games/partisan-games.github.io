/** Preserved courier poses and measurements, independent of the German replacement. */
export default {
  view: 'side',
  'src': 'game-ready/vojnici/partizanski-kurir-sprites.webp',
  'frame': {
    'width': 288,
    'height': 256
  },
  'columns': 4,
  'gutter': 4,
  'anchor': {
    'x': 150,
    'y': 244
  },
  'body': [
    50,
    70,
    250,
    244
  ],
  'stride': 0.776,
  'clips': {
    'aim': {
      'row': 0,
      'frameCount': 4,
      'seconds': 1.4,
      'loop': true
    },
    'attack': {
      'row': 1,
      'frameCount': 4,
      'seconds': 0.32,
      'loop': false,
      'muzzle': {
        'x': 247,
        'y': 141,
        'angle': 0
      }
    },
    'dead': {
      'row': 2,
      'frameCount': 4,
      'seconds': 0.64,
      'loop': false
    },
    'idle': {
      'row': 3,
      'frameCount': 4,
      'seconds': 1.6,
      'loop': true
    },
    'walk': {
      'row': 4,
      'frameCount': 4,
      'seconds': 0.8,
      'loop': true
    },
    'raisedAttack': {
      'row': 5,
      'frameCount': 4,
      'seconds': 0.32,
      'loop': false,
      'muzzle': {
        'x': 222,
        'y': 62,
        'angle': -0.7853981633974483
      }
    }
  }
}
