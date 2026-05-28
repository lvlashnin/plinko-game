import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import tanstackQuery from "@tanstack/eslint-plugin-query";
import importPlugin from "eslint-plugin-import";

const eslintConfig = defineConfig([
  // ─── Next.js base ────────────────────────────────────────────────────────────
  ...nextVitals,
  ...nextTs,

  // ─── TanStack Query ──────────────────────────────────────────────────────────
  // Ловит: queryKey не совпадающий с зависимостями queryFn,
  // неправильный enabled, забытые await в mutationFn.
  ...tanstackQuery.configs["flat/recommended"],

  // ─── Ignores ─────────────────────────────────────────────────────────────────
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),

  // ─── Project rules ───────────────────────────────────────────────────────────
  {
    plugins: {
      import: importPlugin,
    },
    rules: {
      // ── Оригинальное правило ────────────────────────────────────────────────
      "func-style": ["error", "expression", { allowArrowFunctions: true }],

      // ── Law 1 — Separation of concerns ─────────────────────────────────────
      // Компоненты не должны импортировать сторы напрямую —
      // только через доменные хуки.
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/lib/store/*"],
              message:
                "Import store via a domain hook (src/hooks/), not directly in components. Law 1.",
            },
            {
              group: ["@/lib/api"],
              importNames: ["apiClient"],
              message:
                "apiClient must be called inside queryFn / mutationFn only. Law 1.",
            },
          ],
        },
      ],

      // ── Law 2 — Zero magic code (credit safety) ─────────────────────────────
      // parseFloat и Number() на кредитных строках разрушают BigInt-точность.
      // Полный запрет на parseFloat в src/ — если нужен для не-кредитных
      // вещей, добавь eslint-disable с комментарием-объяснением.
      "no-restricted-globals": [
        "error",
        {
          name: "parseFloat",
          message:
            "Use parseCredits() from @/lib/utils for credit values. parseFloat loses BigInt precision. credit-math skill.",
        },
      ],
      "no-restricted-syntax": [
        "error",
        // Number(someVar) — запрещён там же, где parseFloat
        {
          selector:
            "CallExpression[callee.name='Number'][arguments.length=1]",
          message:
            "Avoid Number() on credit strings — use parseCredits() or BigInt() directly. credit-math skill.",
        },
      ],

      // ── Law 3 — DRY: import order ────────────────────────────────────────────
      // Помогает видеть дубли и неправильные зависимости между слоями.
      "import/no-cycle": ["error", { maxDepth: 3 }],

      // ── Law 4 — Clean architecture: no cross-layer imports ───────────────────
      // Типы не должны импортировать ничего из app / components / hooks.
      // Constants не должны импортировать из store.
      "import/no-restricted-paths": [
        "error",
        {
          zones: [
            {
              target: "./src/types",
              from: ["./src/app", "./src/components", "./src/hooks", "./src/lib/store"],
              message: "src/types must not import from app / components / hooks / store. Law 4.",
            },
            {
              target: "./src/lib/constants",
              from: ["./src/lib/store", "./src/hooks", "./src/components", "./src/app"],
              message: "Constants must not import from store / hooks / components. Law 4.",
            },
          ],
        },
      ],
    },
  },
]);

export default eslintConfig;