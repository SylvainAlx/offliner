/** Draws before giving up on finding a name other than the current one. */
const MAX_DRAWS = 20;

/**
 * A name from `generate` other than `current` (compared without case or
 * surrounding spaces), so that the dice always changes something. Gives the
 * last draw if every one matched.
 */
export function drawNewName(generate: () => string, current: string): string {
  const taken = current.trim().toLocaleLowerCase();
  let name = generate();
  for (let draw = 1; draw < MAX_DRAWS && name.trim().toLocaleLowerCase() === taken; draw++) {
    name = generate();
  }
  return name;
}
