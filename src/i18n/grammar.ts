/** "de Velora", but "d'Arays" before a vowel or a mute h. */
export function elidedOf(name: string): string {
  return /^[aeiouyàâäéèêëîïôöùûüh]/i.test(name) ? `d'${name}` : `de ${name}`;
}

/**
 * The `of` format of the texts: `{{planet, of}}` gives "de Velora" or
 * "d'Arays" in French. Other languages write their own "of" in the text and
 * leave the name as it is.
 */
export function formatOf(name: string, language: string | undefined): string {
  return language === "fr" ? elidedOf(name) : name;
}
