import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Resolve the plugin from tests/node_modules (CI already runs npm ci there).
const require = createRequire(
  path.join(path.dirname(fileURLToPath(import.meta.url)), "tests", "package.json")
);
const noUnsanitized = require("eslint-plugin-no-unsanitized");

// Security gate for the plugin runtime JS next to PimpMyKoha.pm (bootstrap,
// escape, storage, …). Numbered modules under assets/ remain a residual XSS
// backlog; see SECURITY.md.
export default [
  {
    ...noUnsanitized.configs.recommended,
    files: ["Koha/Plugin/PimpMyKoha/*.js"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "script",
      globals: {
        window: "readonly",
        document: "readonly",
        console: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        URL: "readonly",
        URLSearchParams: "readonly",
        fetch: "readonly",
        CustomEvent: "readonly",
        Promise: "readonly",
      },
    },
  },
  {
    ignores: [
      "**/node_modules/**",
      "releases/**",
      "legacy/**",
      "dev/**",
      "tests/**",
      "Koha/Plugin/PimpMyKoha/assets/**",
    ],
  },
];
