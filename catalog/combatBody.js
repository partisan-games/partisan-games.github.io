/**
 * The catalogue is there to try the characters of the games (owner, 2026-12-01), so every block of these kinds is the
 * game's own combat body, never a picture or a clip player.
 */
export const characterKinds = ['vojnici', 'vozila', 'avioni', 'brodovi', 'artiljerija']

/** Whether a block is a combat body: it has health to lose and takes hits. */
export const isCombatBody = block => Boolean(block?.health?.maximum && block.takeHit)
