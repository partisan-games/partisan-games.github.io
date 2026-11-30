import { description as partisan } from './PartisanLowpoly.js'

const model = { ...partisan.model, file: 'cetnik/model.fbx' }

export const models = [model, partisan.twoHandedWeapon]
export const description = { ...partisan, model }
