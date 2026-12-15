/**
 * Poses every 3D figure's model can play, as all share one skeleton, that no character has among its own clips, so a
 * game loads them only where it uses them, added with `playing`: resting sitting on a crate or a bench (`sit`), with a
 * gun in the lap (`sitGun`), on the ground (`ground`) or lying (`lie`), and the gestures of a crowd, yelling, clapping
 * and raising a fist while sitting, and greeting.
 */
export const poseClips = { yell: 'Yelling', sit: 'Sitting Idle', sitGun: 'Sitting Gun Motion', ground: 'Sitting On Ground Idle',
  lie: 'Lying Idle', clap: 'Sitting Clap', fist: 'Sitting Fist Pump', greet: 'Standing Greeting' }

/** Work that every 3D figure can do with bare hands: pushing something heavy and climbing up onto it. */
export const labourClips = { push: 'Pushing', climb: 'Climbing Up Wall' }
