/**
 * Faces in turn for the men of a level, all of a model's before one comes again (owner, 2026-12-05): `dresses` maps a
 * description to the dresses of its faces, and each call gives the description with the next of them; a description
 * without dresses as it is.
 */
export default function facesInTurn(dresses) {
  const given = new Map()
  return description => {
    const faces = dresses.get(description)
    if (!faces) return description
    const count = given.get(description) ?? 0
    given.set(description, count + 1)
    return { ...description, dress: faces[count % faces.length] }
  }
}
