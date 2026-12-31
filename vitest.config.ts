import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

try { process.loadEnvFile(".env"); } catch {}
// Tests use their own database, which they wipe.
const url = new URL(process.env.DATABASE_URL!);
url.pathname = "/maintara_test";
process.env.DATABASE_URL = url.toString();

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: { fileParallelism: false, globalSetup: "./tests/global-setup.ts" },
});
