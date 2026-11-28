import { defineConfig } from "vitest/config";

// Testes de segurança/permissões contra o Supabase (usa .env.local + .env.test).
// Rodar: npm run test:seguranca
export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    exclude: ["tests/unit/**", "node_modules/**"],
    globalSetup: ["tests/setup/global-setup.ts"],
    // Os testes compartilham as mesmas linhas no banco: nada em paralelo.
    fileParallelism: false,
    sequence: { concurrent: false },
    testTimeout: 30_000,
    hookTimeout: 120_000,
    reporters: ["verbose"],
  },
});
