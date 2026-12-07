import cloudflare from "@cloudflare/oxlint-config/vite-plus";
import { defineConfig } from "vite-plus";

const ignorePatterns = [
  "**/build/**",
  "**/dist/**",
  "**/.react-router/**",
  ".agent/**",
  ".agents/**",
  ".claude/**",
  ".codex/**",
  ".continue/**",
  ".cursor/**",
  ".gemini/**",
  ".opencode/**",
  ".pi/**",
  ".roo/**",
  ".windsurf/**",
];

export default defineConfig({
  fmt: { ignorePatterns },
  lint: {
    extends: [cloudflare],
    env: cloudflare.env,
    ignorePatterns: [...cloudflare.ignorePatterns, ...ignorePatterns],
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: {
      "vite-plus/prefer-vite-plus-imports": "error",
    },
    overrides: [
      {
        files: ["backend/**/*.ts"],
        rules: {
          // Nest injects constructor parameters by their runtime class; `import type` erases it and breaks DI.
          "typescript/consistent-type-imports": "off",
        },
      },
      {
        files: ["frontend/**/*.{ts,tsx}"],
        rules: {
          "typescript/no-misused-promises": ["error", { checksVoidReturn: { attributes: false } }],
          "typescript/only-throw-error": [
            "error",
            {
              allow: [{ from: "package", package: "react-router", name: "DataWithResponseInit" }],
            },
          ],
        },
      },
      {
        files: ["frontend/app/components/ui/**"],
        rules: {
          // shadcn regenerates these files with `import * as React`.
          "import/no-namespace": "off",
        },
      },
    ],
    options: { typeAware: true, typeCheck: true },
  },
  test: { include: ["backend/src/**/*.spec.ts", "backend/test/**/*.e2e-spec.ts"] },
});
