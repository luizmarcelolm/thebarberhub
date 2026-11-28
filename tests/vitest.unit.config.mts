import { defineConfig } from "vitest/config";

// Testes unitários (sem banco, sem .env). Rodar: npm run test:unit
export default defineConfig({
  test: {
    include: ["tests/unit/**/*.test.ts"],
    reporters: ["verbose"],
  },
});
