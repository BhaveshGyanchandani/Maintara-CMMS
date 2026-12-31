import { existsSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

if (existsSync(".env")) {
  console.log(".env already exists; leaving it alone.");
} else {
  const secret = () => randomBytes(24).toString("base64url");
  const db = secret();
  writeFileSync(
    ".env",
    [
      `POSTGRES_PASSWORD=${db}`,
      `DATABASE_URL=postgres://maintara:${db}@127.0.0.1:5440/maintara`,
      `BETTER_AUTH_SECRET=${secret()}${secret()}`,
      "BETTER_AUTH_URL=http://localhost:3217",
      `SEED_PASSWORD=${secret()}`,
      "",
    ].join("\n"),
  );
  console.log("Wrote .env");
}
