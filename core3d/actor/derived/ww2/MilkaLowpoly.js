import { milka } from './PartisanWomen.js'
import { packed } from './partisanFigure.js'
import { bareHandClips } from '/core3d/actor/characters/armedWith.js'
import dressFighter from '/core3d/actor/characters/dressFighter.js'

const { prefix, size, angle, motionHips } = milka.description.model
/** Milka's lighter body, sharing her clothes and skeleton, with only the clips of an unarmed woman. */
export const meshModel = { file: 'woman-rebecca-lowpoly/model.fbx', prefix, size, angle, motionHips,
  ownPictures: false, animDict: bareHandClips }
const { outfit } = milka.looks['braon-pantalone']
const woman = packed({ models: [meshModel], description: { model: meshModel, animDict: bareHandClips,
  raise: 0, dress: mesh => dressFighter(mesh, outfit) } })

/** No cap, weapons or belt grenades: the woman and the pack on her upper back. */
export const { description, models, accessories } = woman
