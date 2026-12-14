// Measurements of the art, kept by hand.
export default {
  'zundapp-k600': {
    'name': 'Zündapp K600',
    'size': {
      'length': 2.15,
      'height': 1.75,
      'width': 0.8
    },
    'durability': 'motorcycle',
    'speed': 5.5,
    'physicalModel': null,
    'armed': false,
    'gun': {
      'reload': 4.5,
      'speed': 40,
      'muzzle': {
        'ahead': -1.836061946902655,
        'above': 0.9796460176991151
      }
    }
  },
  'bmw-r12': {
    'name': 'BMW R12',
    'size': {
      'length': 2.1,
      'height': 1.65,
      'width': 1.65
    },
    'durability': 'motorcycle',
    'speed': 5,
    'physicalModel': null,
    'armed': false,
    'gun': {
      'reload': 4.5,
      'speed': 40,
      'muzzle': {
        'ahead': -1.728879310344828,
        'above': 0.9426724137931034
      }
    }
  },
  'sdkfz-231': {
    'name': 'Sd.Kfz. 231',
    'size': {
      'length': 5.85,
      'height': 2.775,
      'width': 2.2
    },
    'durability': 'armoredCar',
    'speed': 4.8,
    'physicalModel': 'sdkfz-231',
    'armed': true,
    'gun': {
      'reload': 0.75,
      'speed': 40,
      'reach': 30,
      'hit': 'cannon20',
      'muzzle': {
        'ahead': 2.1619565217391306,
        'above': 0.9296739130434784
      }
    }
  },
  'pzkpf-612': {
    'name': 'Pz.Kpfw. 612',
    'size': {
      'length': 5.85,
      'height': 2.725,
      'width': 2.2
    },
    'durability': 'armoredCar',
    'speed': 4,
    'physicalModel': 'pzkpf-612',
    'armed': true,
    'gun': {
      'reload': 4.5,
      'speed': 40,
      'hit': 'shell37',
      'muzzle': {
        'ahead': -0.12044117647058812,
        'above': 1.0355882352941177
      }
    }
  },
  'mercedes-830bl': {
    'name': 'Horch 830',
    'size': {
      'length': 5.05,
      'height': 2.05,
      'width': 1.8
    },
    'durability': 'car',
    'speed': 5,
    'physicalModel': null,
    'armed': false,
    'gun': {
      'reload': 4.5,
      'speed': 40,
      'muzzle': {
        'ahead': 2.989723926380368,
        'above': 1.7995398773006133
      }
    }
  },
  'marder-ii': {
    'name': 'Marder II',
    'size': {
      'length': 6.36,
      'height': 2.875,
      'width': 2.28
    },
    'durability': 'lightTank',
    'speed': 3.5,
    'physicalModel': 'marder-ii',
    'armed': true,
    'gun': {
      'reload': 4.5,
      'speed': 40,
      'hit': 'shell75',
      'muzzle': {
        'ahead': 3.1615652173913045,
        'above': 0.9201086956521738
      }
    }
  },
  'elefant': {
    'name': 'Elefant',
    'size': {
      'length': 8.14,
      'height': 3.025,
      'width': 3.38
    },
    'durability': 'heavyTank',
    'speed': 2.3,
    'physicalModel': 'elefant',
    'armed': true,
    'gun': {
      'reload': 4.5,
      'speed': 40,
      'hit': 'shell75',
      'muzzle': {
        'ahead': 4.046337209302326,
        'above': 0.7069767441860465
      }
    }
  }
}
