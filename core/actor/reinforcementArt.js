import spriteArt from './spriteArt.js'

const { rifleman } = spriteArt

// Measurements of the art, kept by hand.
export const actorArt = {
  'rboot': {
    'src': 'game-ready/brodovi/rboot-sprites.webp',
    'width': 1408,
    'height': 245,
    'anchor': {
      'x': 704.0,
      'y': 122.5
    },
    'bounds': [
      5,
      5,
      1404,
      222
    ],
    'facing': 1,
    'clips': {
      'intact': {
        'row': 0,
        'ms': [
          1600.0
        ],
        'loop': true,
        'frameColumns': [
          0
        ]
      },
      'damaged': {
        'row': 1,
        'ms': [
          1600.0
        ],
        'loop': true,
        'frameColumns': [
          0
        ]
      },
      'heavy': {
        'row': 2,
        'ms': [
          1600.0
        ],
        'loop': true,
        'frameColumns': [
          0
        ]
      },
      'wreck': {
        'row': 3,
        'ms': [
          1600.0
        ],
        'loop': true,
        'frameColumns': [
          0
        ]
      }
    },
    'muzzlePoint': [
      1186,
      109
    ]
  },
  'rboot-damaged': {
    'src': 'game-ready/brodovi/rboot-damaged.webp',
    'width': 1408,
    'height': 245,
    'anchor': {
      'x': 704.0,
      'y': 122.5
    },
    'bounds': [
      5,
      5,
      1404,
      222
    ],
    'facing': 1,
    'clips': {
      'damaged': {
        'row': 0,
        'ms': [
          1600
        ],
        'loop': true
      }
    },
    'muzzlePoint': [
      1186,
      109
    ],
    'heavy': 'rboot-heavy'
  },
  'rboot-heavy': {
    'src': 'game-ready/brodovi/rboot-heavy.webp',
    'width': 1408,
    'height': 245,
    'anchor': {
      'x': 704.0,
      'y': 122.5
    },
    'bounds': [
      5,
      5,
      1404,
      222
    ],
    'facing': 1,
    'clips': {
      'heavy': {
        'row': 0,
        'ms': [
          1600
        ],
        'loop': true
      }
    },
    'muzzlePoint': [
      1186,
      109
    ]
  },
  'mfp': {
    'src': 'game-ready/brodovi/mfp-sprites.webp',
    'width': 1888,
    'height': 332,
    'anchor': {
      'x': 944.0,
      'y': 166.0
    },
    'bounds': [
      4,
      9,
      1883,
      318
    ],
    'facing': 1,
    'clips': {
      'intact': {
        'row': 0,
        'ms': [
          1600.0
        ],
        'loop': true,
        'frameColumns': [
          0
        ]
      },
      'damaged': {
        'row': 1,
        'ms': [
          1600.0
        ],
        'loop': true,
        'frameColumns': [
          0
        ]
      },
      'heavy': {
        'row': 2,
        'ms': [
          1600.0
        ],
        'loop': true,
        'frameColumns': [
          0
        ]
      },
      'wreck': {
        'row': 3,
        'ms': [
          1600.0
        ],
        'loop': true,
        'frameColumns': [
          0
        ]
      }
    },
    'muzzlePoint': [
      333,
      58
    ]
  },
  'mfp-damaged': {
    'src': 'game-ready/brodovi/mfp-damaged.webp',
    'width': 1888,
    'height': 332,
    'anchor': {
      'x': 944.0,
      'y': 166.0
    },
    'bounds': [
      4,
      9,
      1883,
      318
    ],
    'facing': 1,
    'clips': {
      'damaged': {
        'row': 0,
        'ms': [
          1600
        ],
        'loop': true
      }
    },
    'muzzlePoint': [
      333,
      58
    ],
    'heavy': 'mfp-heavy'
  },
  'mfp-heavy': {
    'src': 'game-ready/brodovi/mfp-heavy.webp',
    'width': 1888,
    'height': 332,
    'anchor': {
      'x': 944.0,
      'y': 166.0
    },
    'bounds': [
      4,
      9,
      1883,
      318
    ],
    'facing': 1,
    'clips': {
      'heavy': {
        'row': 0,
        'ms': [
          1600
        ],
        'loop': true
      }
    },
    'muzzlePoint': [
      333,
      58
    ]
  },
  'vorpostenboot': {
    'src': 'game-ready/brodovi/vorpostenboot-sprites.webp',
    'width': 1128,
    'height': 225,
    'anchor': {
      'x': 564.0,
      'y': 112.5
    },
    'bounds': [
      52,
      13,
      1069,
      208
    ],
    'facing': 1,
    'clips': {
      'intact': {
        'row': 0,
        'ms': [
          1600.0
        ],
        'loop': true,
        'frameColumns': [
          0
        ]
      },
      'damaged': {
        'row': 1,
        'ms': [
          1600.0
        ],
        'loop': true,
        'frameColumns': [
          0
        ]
      },
      'heavy': {
        'row': 2,
        'ms': [
          1600.0
        ],
        'loop': true,
        'frameColumns': [
          0
        ]
      },
      'wreck': {
        'row': 3,
        'ms': [
          1600.0
        ],
        'loop': true,
        'frameColumns': [
          0
        ]
      }
    },
    'muzzlePoint': [
      932,
      107
    ]
  },
  'vorpostenboot-damaged': {
    'src': 'game-ready/brodovi/vorpostenboot-damaged.webp',
    'width': 1128,
    'height': 225,
    'anchor': {
      'x': 564.0,
      'y': 112.5
    },
    'bounds': [
      52,
      13,
      1069,
      208
    ],
    'facing': 1,
    'clips': {
      'damaged': {
        'row': 0,
        'ms': [
          1600
        ],
        'loop': true
      }
    },
    'muzzlePoint': [
      932,
      107
    ],
    'heavy': 'vorpostenboot-heavy'
  },
  'vorpostenboot-heavy': {
    'src': 'game-ready/brodovi/vorpostenboot-heavy.webp',
    'width': 1128,
    'height': 225,
    'anchor': {
      'x': 564.0,
      'y': 112.5
    },
    'bounds': [
      52,
      13,
      1069,
      208
    ],
    'facing': 1,
    'clips': {
      'heavy': {
        'row': 0,
        'ms': [
          1600
        ],
        'loop': true
      }
    },
    'muzzlePoint': [
      932,
      107
    ]
  },
  'sea-mine': {
    'src': 'game-ready/brodovi/sea-mine-sprites.webp',
    'width': 38,
    'height': 38,
    'anchor': {
      'x': 19.0,
      'y': 19.0
    },
    'bounds': [
      4,
      4,
      33,
      34
    ],
    'facing': 1,
    'clips': {
      'float': {
        'row': 0,
        'ms': [
          600.0,
          600.0,
          600.0,
          600.0
        ],
        'loop': true
      }
    }
  },
  'he111': {
    'src': 'game-ready/avioni/he111-sprites.webp',
    'width': 706,
    'height': 238,
    'anchor': {
      'x': 353.0,
      'y': 119.0
    },
    'bounds': [
      7,
      29,
      700,
      213
    ],
    'facing': -1,
    'clips': {
      'idle': {
        'row': 0,
        'ms': [
          800.0,
          800.0
        ],
        'loop': true
      },
      'attack': {
        'row': 1,
        'ms': [
          400.0,
          400.0
        ],
        'loop': false
      },
      'damaged': {
        'row': 2,
        'ms': [
          800.0,
          800.0
        ],
        'loop': true
      },
      'dead': {
        'row': 3,
        'ms': [
          800.0
        ],
        'loop': false
      }
    },
    'layers': [
      {
        'name': 'propeller',
        'image': 'assets/images/game-ready/avioni/propeller-side-sprites.webp',
        'frame': [
          12,
          48
        ],
        'frames': 4,
        'seconds': 0.12,
        'mount': [
          110,
          179
        ],
        'anchor': [
          6,
          24
        ],
        'hideOn': [
          'dead'
        ],
        'reused': true
      }
    ]
  },
  'storch': {
    'src': 'game-ready/avioni/storch-sprites.webp',
    'width': 305,
    'height': 195,
    'anchor': {
      'x': 152.5,
      'y': 97.5
    },
    'bounds': [
      7,
      28,
      297,
      160
    ],
    'facing': -1,
    'clips': {
      'idle': {
        'row': 0,
        'ms': [
          400.0,
          400.0,
          400.0,
          400.0
        ],
        'loop': true
      },
      'damaged': {
        'row': 2,
        'ms': [
          400.0,
          400.0,
          400.0,
          400.0
        ],
        'loop': true
      },
      'dead': {
        'row': 3,
        'ms': [
          800.0
        ],
        'loop': false
      }
    },
    'layers': [
      {
        'name': 'propeller',
        'image': 'assets/images/game-ready/avioni/propeller-side-sprites.webp',
        'frame': [
          12,
          48
        ],
        'frames': 4,
        'seconds': 0.12,
        'mount': [
          13,
          92
        ],
        'anchor': [
          6,
          24
        ],
        'hideOn': [
          'dead'
        ],
        'reused': true
      }
    ]
  },
  'motorcycle': {
    'src': 'game-ready/vozila/motorcycle-sprites.webp',
    'width': 156,
    'height': 108,
    'anchor': {
      'x': 78.0,
      'y': 104
    },
    'bounds': [
      7,
      9,
      149,
      104
    ],
    'facing': 1,
    'clips': {
      'idle': {
        'row': 0,
        'ms': [
          400.0,
          400.0,
          400.0,
          400.0
        ],
        'loop': true
      },
      'drive': {
        'row': 1,
        'ms': [
          160.0,
          160.0,
          160.0,
          160.0
        ],
        'loop': true
      },
      'attack': {
        'row': 2,
        'ms': [
          100.0,
          100.0,
          100.0,
          100.0
        ],
        'loop': false
      },
      'damaged': {
        'row': 3,
        'ms': [
          160.0,
          160.0,
          160.0,
          160.0
        ],
        'loop': true
      },
      'dead': {
        'row': 4,
        'ms': [
          400.0,
          400.0,
          400.0,
          400.0
        ],
        'loop': true
      },
      'gun': {
        'row': 5,
        'ms': [
          100.0,
          100.0,
          100.0,
          100.0
        ],
        'loop': false
      }
    },
    'layers': [
      {
        'name': 'turret',
        'image': 'assets/images/game-ready/vozila/motorcycle-sprites.webp',
        'row': 5,
        'frames': 4,
        'seconds': 0.4,
        'anchor': [
          57,
          62
        ],
        'mount': [
          71,
          58
        ],
        'hideOn': [
          'dead'
        ]
      }
    ],
    'muzzlePoint': [
      106,
      55
    ]
  },
  'sdkfz251': {
    'src': 'game-ready/vozila/sdkfz251-sprites.webp',
    'width': 246,
    'height': 118,
    'anchor': {
      'x': 123.0,
      'y': 114
    },
    'bounds': [
      6,
      9,
      239,
      114
    ],
    'facing': -1,
    'clips': {
      'idle': {
        'row': 0,
        'ms': [
          400.0,
          400.0,
          400.0,
          400.0
        ],
        'loop': true
      },
      'drive': {
        'row': 1,
        'ms': [
          160.0,
          160.0,
          160.0,
          160.0
        ],
        'loop': true
      },
      'attack': {
        'row': 2,
        'ms': [
          100.0,
          100.0,
          100.0,
          100.0
        ],
        'loop': false
      },
      'damaged': {
        'row': 3,
        'ms': [
          160.0,
          160.0,
          160.0,
          160.0
        ],
        'loop': true
      },
      'dead': {
        'row': 4,
        'ms': [
          400.0,
          400.0,
          400.0,
          400.0
        ],
        'loop': true
      },
      'gun': {
        'row': 5,
        'ms': [
          100.0,
          100.0,
          100.0,
          100.0
        ],
        'loop': false
      }
    },
    'muzzlePoint': [
      95,
      31
    ]
  },
  'sdkfz222': {
    'src': 'game-ready/vozila/sdkfz222-sprites.webp',
    'width': 204,
    'height': 91,
    'anchor': {
      'x': 102.0,
      'y': 87
    },
    'bounds': [
      6,
      -30,
      197,
      87
    ],
    'facing': -1,
    'clips': {
      'idle': {
        'row': 0,
        'ms': [
          400.0,
          400.0,
          400.0,
          400.0
        ],
        'loop': true
      },
      'drive': {
        'row': 1,
        'ms': [
          160.0,
          160.0,
          160.0,
          160.0
        ],
        'loop': true
      },
      'attack': {
        'row': 2,
        'ms': [
          100.0,
          100.0,
          100.0,
          100.0
        ],
        'loop': false
      },
      'damaged': {
        'row': 3,
        'ms': [
          160.0,
          160.0,
          160.0,
          160.0
        ],
        'loop': true
      },
      'dead': {
        'row': 4,
        'ms': [
          1600.0
        ],
        'loop': false
      },
      'gun': {
        'row': 5,
        'ms': [
          100.0,
          100.0,
          100.0,
          100.0
        ],
        'loop': false
      }
    },
    'layers': [
      {
        'name': 'turret',
        'image': 'assets/images/game-ready/vozila/sdkfz222-sprites.webp',
        'row': 5,
        'frames': 4,
        'seconds': 0.4,
        'anchor': [
          124,
          59
        ],
        'mount': [
          119,
          10
        ],
        'hideOn': [
          'dead'
        ]
      }
    ],
    'muzzlePoint': [
      20,
      44
    ]
  },
  'partisan-runner': {
    'src': 'game-ready/vojnici/partisan-runner-sprites.webp',
    'width': 300,
    'height': 222,
    'gutter': 4,
    'anchor': {
      'x': 150,
      'y': 200
    },
    'bounds': [
      67,
      20,
      233,
      200
    ],
    'facing': 1,
    'clips': {
      'idle': {
        'row': 0,
        'ms': [
          400.0,
          400.0,
          400.0,
          400.0
        ],
        'loop': true
      },
      'run': {
        'row': 1,
        'ms': [
          56,
          64,
          70,
          90,
          56,
          64,
          70,
          90
        ],
        'loop': true
      },
      'attack': {
        'row': 0,
        'frameColumns': [4, 5, 6, 7],
        'ms': [
          100.0,
          100.0,
          100.0,
          100.0
        ],
        'loop': false
      },
      'hit': {
        'row': 2,
        'ms': [
          80.0,
          80.0,
          80.0,
          80.0
        ],
        'loop': false
      },
      'dead': {
        'row': 2,
        'frameColumns': [4, 5, 6, 7],
        'ms': [
          200.0,
          200.0,
          200.0,
          200.0
        ],
        'loop': false
      }
    },
    'muzzle': {
      'animation': 'attack',
      'frame': 0,
      'point': [
        231,
        59
      ],
      'eventTime': 0
    }
  },
  'partisan-lmg': {
    'src': 'game-ready/vojnici/partisan-lmg-sprites.webp',
    'width': 160,
    'height': 144,
    'anchor': {
      'x': 80.0,
      'y': 140
    },
    'bounds': [
      54,
      59,
      118,
      139
    ],
    'facing': 1,
    'clips': {
      'idle': {
        'row': 0,
        'ms': [
          400.0,
          400.0,
          400.0,
          400.0
        ],
        'loop': true
      },
      'run': {
        'row': 1,
        'ms': [
          140.0,
          140.0,
          140.0,
          140.0
        ],
        'loop': true
      },
      'attack': {
        'row': 2,
        'ms': [
          100.0,
          100.0,
          100.0,
          100.0
        ],
        'loop': false
      },
      'hit': {
        'row': 3,
        'ms': [
          80.0,
          80.0,
          80.0,
          80.0
        ],
        'loop': false
      },
      'dead': {
        'row': 4,
        'ms': [
          200.0,
          200.0,
          200.0,
          200.0
        ],
        'loop': false
      }
    },
    'muzzle': {
      'animation': 'attack',
      'frame': 0,
      'point': [
        117,
        93
      ],
      'eventTime': 0
    }
  },
  'partisan-rear': {
    'src': 'game-ready/vojnici/partisan-rear-sprites.webp',
    'width': 160,
    'height': 144,
    'anchor': {
      'x': 80.0,
      'y': 140
    },
    'bounds': [
      61,
      57,
      116,
      139
    ],
    'facing': 1,
    'clips': {
      'idle': {
        'row': 0,
        'ms': [
          400.0,
          400.0,
          400.0,
          400.0
        ],
        'loop': true
      },
      'run': {
        'row': 1,
        'ms': [
          140.0,
          140.0,
          140.0,
          140.0
        ],
        'loop': true
      },
      'attack': {
        'row': 2,
        'ms': [
          100.0,
          100.0,
          100.0,
          100.0
        ],
        'loop': false
      },
      'hit': {
        'row': 3,
        'ms': [
          80.0,
          80.0,
          80.0,
          80.0
        ],
        'loop': false
      },
      'dead': {
        'row': 4,
        'ms': [
          200.0,
          200.0,
          200.0,
          200.0
        ],
        'loop': false
      }
    },
    'muzzle': {
      'animation': 'attack',
      'frame': 0,
      'point': [
        115,
        78
      ],
      'eventTime': 0
    }
  },
  'partisan-loader': {
    'src': 'game-ready/vojnici/partisan-loader-sprites.webp',
    'width': 160,
    'height': 144,
    'anchor': {
      'x': 80.0,
      'y': 140
    },
    'bounds': [
      61,
      57,
      90,
      139
    ],
    'facing': 1,
    'clips': {
      'idle': {
        'row': 0,
        'ms': [
          400.0,
          400.0,
          400.0,
          400.0
        ],
        'loop': true
      },
      'run': {
        'row': 1,
        'ms': [
          140.0,
          140.0,
          140.0,
          140.0
        ],
        'loop': true
      },
      'hit': {
        'row': 3,
        'ms': [
          80.0,
          80.0,
          80.0,
          80.0
        ],
        'loop': false
      },
      'dead': {
        'row': 4,
        'ms': [
          200.0,
          200.0,
          200.0,
          200.0
        ],
        'loop': false
      },
      'work': {
        'row': 5,
        'ms': [
          400.0,
          400.0,
          400.0,
          400.0
        ],
        'loop': true
      }
    }
  },
  'rifleman-hit': {
    'src': rifleman.src,
    ...rifleman.frame,
    'gutter': rifleman.gutter,
    'anchor': rifleman.anchor,
    'bounds': rifleman.body,
    'facing': 1,
    'clips': {
      'hit': {
        'row': 4,
        'ms': [
          80.0,
          80.0,
          80.0,
          80.0
        ],
        'loop': false
      }
    },
    'referenceSize': [rifleman.frame.width, rifleman.frame.height],
    'referenceBounds': rifleman.body
  },
  'assault-hit': {
    'src': 'game-ready/vojnici/assault-hit-sprites.webp',
    'width': 136,
    'height': 136,
    'anchor': {
      'x': 68.0,
      'y': 132
    },
    'bounds': [
      20,
      47,
      116,
      132
    ],
    'facing': 1,
    'clips': {
      'hit': {
        'row': 0,
        'ms': [
          80.0,
          80.0,
          80.0,
          80.0
        ],
        'loop': false
      }
    },
    'referenceSize': [
      128,
      128
    ],
    'referenceBounds': [
      14,
      35,
      118,
      120
    ]
  },
  'skirmisher-hit': {
    'src': 'game-ready/vojnici/skirmisher-hit-sprites.webp',
    'width': 452,
    'height': 452,
    'anchor': {
      'x': 226.0,
      'y': 448
    },
    'bounds': [
      72,
      198,
      385,
      448
    ],
    'facing': 1,
    'clips': {
      'hit': {
        'row': 0,
        'ms': [
          80.0,
          80.0,
          80.0,
          80.0
        ],
        'loop': false
      }
    },
    'referenceSize': [
      444,
      444
    ],
    'referenceBounds': [
      46,
      111,
      407,
      366
    ]
  },
  'partisan-bearer-hit': {
    'src': 'game-ready/vojnici/partisan-bearer-hit-sprites-redraw.webp',
    'width': 551,
    'height': 732,
    'anchor': {
      'x': 275.5,
      'y': 728
    },
    'bounds': [
      57,
      81,
      493,
      728
    ],
    'facing': 1,
    'clips': {
      'hit': {
        'row': 0,
        'ms': [
          80.0,
          80.0,
          80.0,
          80.0
        ],
        'loop': false
      }
    },
    'referenceSize': [
      543,
      724
    ],
    'referenceBounds': [
      33,
      32,
      480,
      682
    ]
  },
  'italian-bearer-hit': {
    'src': 'game-ready/vojnici/italian-bearer-hit-sprites.webp',
    'width': 452,
    'height': 451,
    'anchor': {
      'x': 226.0,
      'y': 447
    },
    'bounds': [
      139,
      48,
      326,
      447
    ],
    'facing': 1,
    'clips': {
      'hit': {
        'row': 0,
        'ms': [
          80.0,
          80.0,
          80.0,
          80.0
        ],
        'loop': false
      }
    },
    'referenceSize': [
      444,
      443
    ],
    'referenceBounds': [
      140,
      22,
      335,
      423
    ]
  },
  'partisan-crew-hit': {
    'src': 'game-ready/artiljerija/partisan-crew-hit-sprites.webp',
    'width': 324,
    'height': 320,
    'anchor': {
      'x': 162.0,
      'y': 316
    },
    'bounds': [
      67,
      37,
      282,
      316
    ],
    'facing': 1,
    'clips': {
      'hit': {
        'row': 0,
        'ms': [
          80.0,
          80.0,
          80.0,
          80.0
        ],
        'loop': false
      }
    },
    'referenceSize': [
      316,
      312
    ],
    'referenceBounds': [
      45,
      15,
      268,
      295
    ]
  },
  'italian-crew-hit': {
    'src': 'game-ready/artiljerija/italian-crew-hit-sprites.webp',
    'width': 322,
    'height': 322,
    'anchor': {
      'x': 161.0,
      'y': 318
    },
    'bounds': [
      57,
      32,
      262,
      318
    ],
    'facing': 1,
    'clips': {
      'hit': {
        'row': 0,
        'ms': [
          80.0,
          80.0,
          80.0,
          80.0
        ],
        'loop': false
      }
    },
    'referenceSize': [
      314,
      314
    ],
    'referenceBounds': [
      47,
      16,
      253,
      303
    ]
  },
  'grenadier-hit': {
    'src': 'game-ready/vojnici/grenadier-hit-sprites.webp',
    'width': 74,
    'height': 80,
    'anchor': {
      'x': 37.0,
      'y': 76
    },
    'bounds': [
      10,
      6,
      69,
      76
    ],
    'facing': 1,
    'clips': {
      'hit': {
        'row': 0,
        'ms': [
          80.0,
          80.0,
          80.0,
          80.0
        ],
        'loop': false
      }
    },
    'referenceSize': [
      66,
      72
    ],
    'referenceBounds': [
      0,
      0,
      66,
      70
    ]
  },
  'machine-gunner-hit': {
    'src': 'game-ready/vojnici/mitraljezac-pixel-sprites.webp',
    'width': 126,
    'height': 54,
    'gutter': 4,
    'anchor': {
      'x': 126,
      'y': 54
    },
    'bounds': [
      0,
      0,
      126,
      54
    ],
    'facing': 1,
    'clips': {
      'hit': {
        'row': 3,
        'ms': [
          80.0,
          80.0,
          80.0,
          80.0
        ],
        'loop': false
      }
    },
    'referenceSize': [
      126,
      54
    ],
    'referenceBounds': [
      0,
      0,
      126,
      54
    ]
  },
  'hummel-damaged': {
    'src': 'game-ready/tenkovi/hummel-damaged.webp',
    'width': 320,
    'height': 160,
    'anchor': {
      'x': 160.0,
      'y': 80.0
    },
    'bounds': [
      18,
      10,
      304,
      148
    ],
    'facing': 1,
    'clips': {
      'damaged': {
        'row': 0,
        'ms': [
          1600.0
        ],
        'loop': true
      }
    },
    'referenceSize': [
      320,
      160
    ],
    'referenceBounds': [
      16,
      10,
      306,
      148
    ],
    'offset': [
      0,
      0
    ]
  },
  'opel-damaged': {
    'src': 'game-ready/kamioni/opel-damaged.webp',
    'width': 320,
    'height': 160,
    'anchor': {
      'x': 160.0,
      'y': 80.0
    },
    'bounds': [
      4,
      5,
      316,
      156
    ],
    'facing': 1,
    'clips': {
      'damaged': {
        'row': 0,
        'ms': [
          1600.0
        ],
        'loop': true
      }
    },
    'referenceSize': [
      320,
      160
    ],
    'referenceBounds': [
      16,
      8,
      305,
      149
    ]
  },
  'opel-legion-damaged': {
    'src': 'game-ready/kamioni/opel-legion-damaged.webp',
    'width': 320,
    'height': 160,
    'anchor': {
      'x': 160.0,
      'y': 80.0
    },
    'bounds': [
      4,
      6,
      316,
      156
    ],
    'facing': 1,
    'clips': {
      'damaged': {
        'row': 0,
        'ms': [
          1600.0
        ],
        'loop': true
      }
    },
    'referenceSize': [
      320,
      160
    ],
    'referenceBounds': [
      14,
      8,
      305,
      150
    ]
  },
  'bp42-damaged': {
    'src': 'game-ready/vozovi/bp42-damaged.webp',
    'width': 576,
    'height': 256,
    'anchor': {
      'x': 288.0,
      'y': 128.0
    },
    'bounds': [
      4,
      36,
      571,
      252
    ],
    'facing': 1,
    'clips': {
      'damaged': {
        'row': 0,
        'ms': [
          1600.0
        ],
        'loop': true
      }
    },
    'referenceSize': [
      576,
      256
    ],
    'referenceBounds': [
      10,
      21,
      568,
      233
    ]
  },
  'player-boat-damaged': {
    'src': 'game-ready/brodovi/partizanski-camac-damaged.webp',
    'width': 710,
    'height': 304,
    'anchor': {
      'x': 355.0,
      'y': 152.0
    },
    'bounds': [
      0,
      3,
      710,
      301
    ],
    'facing': 1,
    'clips': {
      'damaged': {
        'row': 0,
        'ms': [
          1600.0
        ],
        'loop': true
      }
    },
    'referenceSize': [
      710,
      304
    ],
    'referenceBounds': [
      0,
      3,
      710,
      301
    ]
  },
  's30-damaged': {
    'src': 'game-ready/brodovi/s30-damaged.webp',
    'width': 1327,
    'height': 211,
    'anchor': {
      'x': 663.5,
      'y': 105.5
    },
    'bounds': [
      9,
      5,
      1318,
      206
    ],
    'facing': 1,
    'clips': {
      'damaged': {
        'row': 0,
        'ms': [
          1600.0
        ],
        'loop': true
      }
    },
    'referenceSize': [
      1327,
      211
    ],
    'referenceBounds': [
      8,
      4,
      1318,
      207
    ]
  },
  'german-launch-damaged': {
    'src': 'game-ready/brodovi/german-launch-damaged.webp',
    'width': 182,
    'height': 80,
    'anchor': {
      'x': 91.0,
      'y': 40.0
    },
    'bounds': [
      6,
      4,
      176,
      76
    ],
    'facing': 1,
    'clips': {
      'damaged': {
        'row': 0,
        'ms': [
          1600.0
        ],
        'loop': true
      }
    },
    'referenceSize': [
      182,
      80
    ],
    'referenceBounds': [
      2,
      2,
      180,
      78
    ]
  },
  'german-skiff-damaged': {
    'src': 'game-ready/brodovi/german-skiff-damaged.webp',
    'width': 174,
    'height': 57,
    'anchor': {
      'x': 87.0,
      'y': 28.5
    },
    'bounds': [
      10,
      5,
      164,
      54
    ],
    'facing': 1,
    'clips': {
      'damaged': {
        'row': 0,
        'ms': [
          1600.0
        ],
        'loop': true
      }
    },
    'referenceSize': [
      174,
      57
    ],
    'referenceBounds': [
      2,
      2,
      171,
      55
    ]
  },
  'patrol-vessel-damaged': {
    'src': 'game-ready/brodovi/patrol-vessel-damaged.webp',
    'width': 304,
    'height': 73,
    'anchor': {
      'x': 152.0,
      'y': 36.5
    },
    'bounds': [
      14,
      4,
      289,
      70
    ],
    'facing': 1,
    'clips': {
      'damaged': {
        'row': 0,
        'ms': [
          1600.0
        ],
        'loop': true
      }
    },
    'referenceSize': [
      304,
      73
    ],
    'referenceBounds': [
      2,
      2,
      302,
      71
    ]
  },
  'flak38-damaged': {
    'src': 'game-ready/artiljerija/flak38-damaged.webp',
    'width': 204,
    'height': 122,
    'anchor': {
      'x': 102.0,
      'y': 61.0
    },
    'bounds': [
      4,
      8,
      200,
      119
    ],
    'facing': 1,
    'clips': {
      'damaged': {
        'row': 0,
        'ms': [
          1600.0
        ],
        'loop': true
      }
    },
    'referenceSize': [
      204,
      122
    ],
    'referenceBounds': [
      0,
      33,
      204,
      122
    ]
  },
  'field-gun-damaged': {
    'src': 'game-ready/artiljerija/field-gun-damaged.webp',
    'width': 400,
    'height': 99,
    'anchor': {
      'x': 200.0,
      'y': 49.5
    },
    'bounds': [
      89,
      4,
      310,
      94
    ],
    'facing': 1,
    'clips': {
      'damaged': {
        'row': 0,
        'ms': [
          1600.0
        ],
        'loop': true
      }
    },
    'referenceSize': [
      400,
      99
    ],
    'referenceBounds': [
      38,
      4,
      264,
      97
    ]
  },
  'house-bunker-damaged': {
    'src': 'game-ready/artiljerija/house-bunker-pixel-damaged.webp',
    'width': 856,
    'height': 572,
    'anchor': {
      'x': 428.0,
      'y': 286.0
    },
    'bounds': [
      6,
      4,
      848,
      570
    ],
    'facing': 1,
    'clips': {
      'damaged': {
        'row': 0,
        'ms': [
          1600.0
        ],
        'loop': true
      }
    },
    'referenceSize': [
      856,
      572
    ],
    'referenceBounds': [
      3,
      2,
      850,
      570
    ]
  },
  'pak38-damaged': {
    'src': 'game-ready/artiljerija/pak38-damaged.webp',
    'width': 233,
    'height': 51,
    'anchor': {
      'x': 116.5,
      'y': 25.5
    },
    'bounds': [
      51,
      4,
      181,
      47
    ],
    'facing': 1,
    'clips': {
      'damaged': {
        'row': 0,
        'ms': [
          1600.0
        ],
        'loop': true
      }
    },
    'referenceSize': [
      233,
      51
    ],
    'referenceBounds': [
      29,
      0,
      233,
      51
    ]
  },
  'bunker-damaged': {
    'src': 'game-ready/artiljerija/betonski-bunker-damaged.webp',
    'width': 492,
    'height': 186,
    'anchor': {
      'x': 246.0,
      'y': 93.0
    },
    'bounds': [
      4,
      8,
      488,
      182
    ],
    'facing': 1,
    'clips': {
      'damaged': {
        'row': 0,
        'ms': [
          1600.0
        ],
        'loop': true
      }
    },
    'referenceSize': [
      492,
      186
    ],
    'referenceBounds': [
      4,
      8,
      488,
      182
    ]
  },
  'shore-mg-damaged': {
    'src': 'game-ready/artiljerija/shore-mg-damaged.webp',
    'width': 240,
    'height': 96,
    'anchor': {
      'x': 120.0,
      'y': 48.0
    },
    'bounds': [
      4,
      4,
      236,
      84
    ],
    'facing': 1,
    'clips': {
      'damaged': {
        'row': 0,
        'ms': [
          1600.0
        ],
        'loop': true
      }
    },
    'referenceSize': [
      240,
      96
    ],
    'referenceBounds': [
      9,
      4,
      232,
      92
    ]
  },
  'deck-crew': {
    'src': 'game-ready/vojnici/deck-crew-sprites.webp',
    'width': 34,
    'height': 34,
    'anchor': {
      'x': 17.0,
      'y': 17.0
    },
    'bounds': [
      4,
      6,
      27,
      29
    ],
    'facing': 1,
    'clips': {
      'idle': {
        'row': 0,
        'ms': [
          400.0,
          400.0,
          400.0,
          400.0
        ],
        'loop': true
      }
    }
  },
  'bf109-damaged': {
    'src': 'game-ready/avioni/bf109-damaged.webp',
    'width': 404,
    'height': 132,
    'anchor': {
      'x': 202.0,
      'y': 66.0
    },
    'bounds': [
      14,
      13,
      390,
      90
    ],
    'facing': 1,
    'clips': {
      'damaged': {
        'row': 0,
        'ms': [
          1600.0
        ],
        'loop': true
      }
    },
    'referenceSize': [
      404,
      132
    ],
    'referenceBounds': [
      14,
      13,
      391,
      90
    ]
  },
  'ju87-damaged': {
    'src': 'game-ready/avioni/ju87-damaged.webp',
    'width': 400,
    'height': 148,
    'anchor': {
      'x': 200.0,
      'y': 74.0
    },
    'bounds': [
      6,
      4,
      394,
      134
    ],
    'facing': 1,
    'clips': {
      'damaged': {
        'row': 0,
        'ms': [
          1600.0
        ],
        'loop': true
      }
    },
    'referenceSize': [
      400,
      148
    ],
    'referenceBounds': [
      6,
      5,
      394,
      135
    ]
  }
}
export const hitBySource = {
  'game-ready/vojnici/nemacki-strelac-sprites.webp': 'rifleman-hit',
  'game-ready/vojnici/nemacki-jurisnik-sprites.webp': 'assault-hit',
  'game-ready/vojnici/partizanski-strelac-sprites.webp': 'skirmisher-hit',
  'game-ready/vojnici/partizanski-zastavnik-sprites-redraw.webp': 'partisan-bearer-hit',
  'game-ready/vojnici/zastavnici-sprites.webp': 'italian-bearer-hit',
  'game-ready/artiljerija/partizanska-posada-sprites.webp': 'partisan-crew-hit',
  'game-ready/artiljerija/italijanska-posada-sprites.webp': 'italian-crew-hit',
  'game-ready/vojnici/bombas-sprites.webp': 'grenadier-hit',
  'game-ready/vojnici/mitraljezac-pixel-sprites.webp': 'machine-gunner-hit'
}
export const damageBySource = {
  'game-ready/brodovi/rboot.webp': 'rboot-damaged',
  'game-ready/brodovi/mfp.webp': 'mfp-damaged',
  'game-ready/brodovi/vorpostenboot.webp': 'vorpostenboot-damaged',
  'game-ready/tenkovi/hummel-sprites.webp': 'hummel-damaged',
  'game-ready/kamioni/opel-blitz-sprites.webp': 'opel-damaged',
  'game-ready/kamioni/opel-blitz-legion-sprites.webp': 'opel-legion-damaged',
  'game-ready/vozovi/bp42-sprites.webp': 'bp42-damaged',
  'game-ready/brodovi/partizanski-camac.webp': 'player-boat-damaged',
  'game-ready/brodovi/schnellboot-s30.webp': 's30-damaged',
  'game-ready/brodovi/german-launch.webp': 'german-launch-damaged',
  'game-ready/brodovi/german-skiff.webp': 'german-skiff-damaged',
  'game-ready/brodovi/german-patrol-vessel.webp': 'patrol-vessel-damaged',
  'game-ready/artiljerija/flak38-postolje.webp': 'flak38-damaged',
  'game-ready/artiljerija/field-gun-carriage-pixel.webp': 'field-gun-damaged',
  'game-ready/artiljerija/house-bunker-pixel.webp': 'house-bunker-damaged',
  'game-ready/artiljerija/pak38-postolje.webp': 'pak38-damaged',
  'game-ready/artiljerija/betonski-bunker.webp': 'bunker-damaged',
  'game-ready/polozaji/mitraljesko-gnezdo-odozgo.webp': 'shore-mg-damaged',
  'game-ready/avioni/bf109-telo.webp': 'bf109-damaged',
  'game-ready/avioni/ju87.webp': 'ju87-damaged'
}
export const vesselLooks = {
  'rboot': {
    'src': 'game-ready/brodovi/rboot.webp',
    'wreck': 'game-ready/brodovi/rboot-wreck.webp',
    'frame': [
      1408,
      245
    ],
    'pixelsPerMetre': 40,
    'crew': {
      'image': 'assets/images/game-ready/vojnici/deck-crew-sprites.webp',
      'frame': [
        34,
        34
      ],
      'frames': 4,
      'seconds': 1.6,
      'hideOn': [
        'wreck'
      ],
      'positions': [
        [
          380,
          110
        ],
        [
          605,
          147
        ],
        [
          915,
          98
        ]
      ]
    }
  },
  'mfp': {
    'src': 'game-ready/brodovi/mfp.webp',
    'wreck': 'game-ready/brodovi/mfp-wreck.webp',
    'frame': [
      1888,
      332
    ],
    'pixelsPerMetre': 40,
    'crew': {
      'image': 'assets/images/game-ready/vojnici/deck-crew-sprites.webp',
      'frame': [
        34,
        34
      ],
      'frames': 4,
      'seconds': 1.6,
      'hideOn': [
        'wreck'
      ],
      'positions': [
        [
          510,
          149
        ],
        [
          812,
          199
        ],
        [
          1227,
          133
        ]
      ]
    }
  },
  'vorpostenboot': {
    'src': 'game-ready/brodovi/vorpostenboot.webp',
    'wreck': 'game-ready/brodovi/vorpostenboot-wreck.webp',
    'frame': [
      1128,
      225
    ],
    'pixelsPerMetre': 40,
    'crew': {
      'image': 'assets/images/game-ready/vojnici/deck-crew-sprites.webp',
      'frame': [
        34,
        34
      ],
      'frames': 4,
      'seconds': 1.6,
      'hideOn': [
        'wreck'
      ],
      'positions': [
        [
          305,
          101
        ],
        [
          485,
          135
        ],
        [
          733,
          90
        ]
      ]
    }
  }
}
