import { beforeEach } from "vitest";
import i18n from "../../src/i18n";

// Tests read the texts in the source language, whatever the machine speaks.
beforeEach(async () => {
  await i18n.changeLanguage("fr");
});
