/**
 * Lets a loose body of `mesh`, a stone, a log or a wreck, fall asleep once it lies still, as the shared bodies never
 * do (a state that only forcing changes); the car striking it wakes it. With some hundred of them along the road a step
 * would else weigh every one each frame, too slow for a phone.
 */
export const mayRest = mesh => mesh.userData.body.forceActivationState(1)
