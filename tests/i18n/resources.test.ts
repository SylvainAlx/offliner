import { describe, expect, it } from "vitest";
import { RESOURCES, NAMESPACES } from "../../src/i18n/resources";
import { SOURCE_LANGUAGE, SUPPORTED_LANGUAGES } from "../../src/i18n/languages";

type Tree = { [key: string]: string | Tree };

/** Every key of a namespace, "a.b.c", with its text. */
function flatten(tree: Tree, prefix = ""): Map<string, string> {
  const entries = new Map<string, string>();
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") entries.set(path, value);
    else for (const [sub, text] of flatten(value, path)) entries.set(sub, text);
  }
  return entries;
}

function placeholders(text: string): string[] {
  return [...text.matchAll(/{{\s*(\w+)[^}]*}}/g)].map((match) => match[1]).sort();
}

const source = RESOURCES[SOURCE_LANGUAGE];
const translations = SUPPORTED_LANGUAGES.filter((language) => language !== SOURCE_LANGUAGE);

describe.each(translations)("the %s translation", (language) => {
  it.each(NAMESPACES)("has exactly the keys of the source in %s", (namespace) => {
    const expected = [...flatten(source[namespace]).keys()].sort();
    const actual = [...flatten(RESOURCES[language][namespace]).keys()].sort();
    expect(actual).toEqual(expected);
  });

  it.each(NAMESPACES)("keeps every placeholder and leaves no text empty in %s", (namespace) => {
    const translated = flatten(RESOURCES[language][namespace]);
    for (const [key, text] of flatten(source[namespace])) {
      const translation = translated.get(key) ?? "";
      expect(translation.trim(), `${namespace}:${key}`).not.toBe("");
      expect(placeholders(translation), `${namespace}:${key}`).toEqual(placeholders(text));
    }
  });
});
