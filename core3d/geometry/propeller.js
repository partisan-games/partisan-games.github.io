import * as THREE from 'three'

/**
 * A propeller drawn for a plane whose model has none of its own to turn: a spinner and `blades` blades reaching
 * `across` metres tip to tip, in the plane x-y, so it turns about z, the line of flight; its middle at its origin.
 * With `spinner: false`, only the blades are added behind the model's existing spinner.
 */
export function createPropeller({ blades = 3, across, color = 0x2b2b2b, spinner = true }) {
  const material = new THREE.MeshLambertMaterial({ color })
  const radius = across / 2
  const group = new THREE.Group()
  if (spinner) {
    const hub = new THREE.Mesh(new THREE.ConeGeometry(radius * .13, radius * .3, 12).rotateX(-Math.PI / 2), material)
    group.add(hub)
  }
  for (let i = 0; i < blades; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(radius * .12, radius, radius * .02).translate(0, radius / 2, 0), material)
    blade.rotation.set(0, .25, i * 2 * Math.PI / blades)
    group.add(blade)
  }
  return group
}
