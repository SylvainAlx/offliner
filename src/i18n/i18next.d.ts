import "i18next";
import type { Messages } from "./resources";

// Types t() against the French files: a mistyped key is a compile error.
// Placeholders are checked by tests/i18n, as JSON values are plain strings.
declare module "i18next" {
  interface CustomTypeOptions {
    resources: Messages;
  }
}
