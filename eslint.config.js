import { defineConfig, globalIgnores } from "eslint/config";
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import eslintConfigPrettier from "eslint-config-prettier";

export default defineConfig([
  globalIgnores(["node_modules", "dist", "build", "coverage", "eslint.config.js"]),
  js.configs.recommended,
  tseslint.configs.recommendedTypeChecked,

  {
    files: ["**/*.ts"],

    languageOptions: {
      parserOptions: { projectService: true },
    },
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": "error",
      "@typescript-eslint/no-unsafe-enum-comparison": "off",
    },
  },
  eslintConfigPrettier, // must be last to override other styles rules
]);
