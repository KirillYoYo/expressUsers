// ESLint v9+ flat config под Node + TypeScript + Prettier
// Подробнее: https://eslint.org/docs/latest/use/configure/configuration-files-new

import js from "@eslint/js";
import tseslint from "typescript-eslint";
import prettierPlugin from "eslint-plugin-prettier";

export default [
  // Базовые правила для JS
  js.configs.recommended,

  // Рекомендованные конфиги для TypeScript от typescript-eslint
  ...tseslint.configs.recommended,

  {
    files: ["src/**/*.{ts,js}"] ,
    languageOptions: {
      ecmaVersion: 2021,
      sourceType: "module",
    },
    plugins: {
      prettier: prettierPlugin,
    },
    rules: {
      // Общие правила под строгую типизацию и читаемость
      "no-console": "off", // в backend часто используем логирование через console на старте

      // Настройки TS-правил (поверх рекомендованных)
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],

      // Интеграция с Prettier: форматирование кода считается предупреждением
      "prettier/prettier": "warn",
    },
  },
];
