import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Resolve the plugin from tests/node_modules (CI already runs npm ci there).
const require = createRequire(
  path.join(path.dirname(fileURLToPath(import.meta.url)), "tests", "package.json")
);
const noUnsanitized = require("eslint-plugin-no-unsanitized");

// Security gate on shipped plugin JS (runtime + assets). Matches BibLibre
// FAIL_ON security / no-unsanitized on the KPZ tree. Third-party vendor
// bundles under assets/guides/vendor stay ignored.
export default [
  {
    ...noUnsanitized.configs.recommended,
    files: ["Koha/Plugin/PimpMyKoha/**/*.js"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "script",
      globals: {
        window: "readonly",
        document: "readonly",
        console: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        setInterval: "readonly",
        clearInterval: "readonly",
        URL: "readonly",
        URLSearchParams: "readonly",
        fetch: "readonly",
        CustomEvent: "readonly",
        Promise: "readonly",
        escapeHTML: "readonly",
        escapeHtml: "readonly",
        PMKEscape: "readonly",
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
      "Koha/Plugin/PimpMyKoha/assets/guides/vendor/**",
    ],
  },
];
