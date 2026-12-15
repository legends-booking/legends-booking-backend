import js from "@eslint/js";
import globals from "globals";
import nodePlugin from "eslint-plugin-n";
import security from "eslint-plugin-security";

export default [
  { ignores: ["node_modules", "uploads", "dist"] },
  js.configs.recommended,
  nodePlugin.configs["flat/recommended"],
  security.configs.recommended,
  {
    languageOptions: { globals: globals.node },
    rules: {
        "n/no-unpublished-import": "off",
        eqeqeq: "error",
       "security/detect-object-injection": "off",
       //"no-floating-promises": "error"
    },
  },
];