// Базовый конфиг ESLint под Node + TypeScript + Prettier
// Используем рекомендуемые правила ESLint и @typescript-eslint + интеграцию с Prettier

module.exports = {
  root: true,
  env: {
    node: true,
    es2021: true,
  },
  parser: "@typescript-eslint/parser", // говорим ESLint разбирать код как TypeScript
  parserOptions: {
    ecmaVersion: 2021,
    sourceType: "module",
    project: undefined, // при необходимости можно включить project: "./tsconfig.json" для ещё более строгой проверки
  },
  plugins: ["@typescript-eslint", "prettier"],
  extends: [
    "eslint:recommended", // базовые рекомендации ESLint
    "plugin:@typescript-eslint/recommended", // рекомендации для TS
    "plugin:prettier/recommended", // включает eslint-plugin-prettier и конфликтующие правила отключает через eslint-config-prettier
  ],
  overrides: [
    {
      files: ["*.ts"],
      rules: {
        // Пример строгих правил, можно усиливать/ослаблять по вкусу
        "@typescript-eslint/no-unused-vars": [
          "warn",
          { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
        ],
        "prettier/prettier": "warn", // форматирование — как предупреждение, а не как ошибка
      },
    },
  ],
  ignorePatterns: [
    "dist", // скомпилированный JS
    "node_modules",
    "generated",
  ],
};
