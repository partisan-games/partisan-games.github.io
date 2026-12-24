import facePatch from '/core3d/actor/characters/facePatch.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'

/** The same small face files work with every outfit of their body. The default keeps its original face. */
const faces = (folder, materials, rect, headPlane) => ({
  id: 'face', name: 'Lice', choices: [
    { id: 'osnovno', name: 'Osnovno' },
    { id: 'mladje', name: 'Mlađe', value: facePatch({ file: `${folder}/faces/young.webp`, materials, rect, headPlane }) },
    { id: 'zrelije', name: 'Zrelije', value: facePatch({ file: `${folder}/faces/mature.webp`, materials, rect, headPlane }) },
  ],
  wear: (look, face) => !face ? look : { ...look, outfit: undefined, hatColor: undefined, dress(mesh, textures) {
    look.dress?.(mesh, textures)
    dressFighter(mesh, look.outfit, textures, look.hatColor)
    face(mesh)
  } },
})

export const nikoletinaFaces = faces('soviet-partisan', ['TexMap'], [154, 140, 146, 138], [1, 0, 0, -.86])
export const danicaFaces = faces('woman-jacket', ['Material__01'], [98, 64, 321, 231])
export const miraFaces = faces('woman-suit', ['Model001_Material007__Alyssa_Ashcroft.png',
  'Model001_Material016__Alyssa_Ashcroft.png', 'Model001_Material003__Alyssa_Ashcroft.png'], [71, 13, 362, 229])
