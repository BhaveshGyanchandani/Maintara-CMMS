import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client } from "pg";

export default async function setup() {
  const url = new URL(process.env.DATABASE_URL!);
  if (url.pathname !== "/maintara_test") throw new Error("Refusing to wipe a non-test database.");
  const admin = new URL(url);
  admin.pathname = "/postgres";
  const root = new Client({ connectionString: admin.toString() });
  await root.connect();
  await root.query("DROP DATABASE IF EXISTS maintara_test WITH (FORCE)");
  await root.query("CREATE DATABASE maintara_test");
  await root.end();

  const client = new Client({ connectionString: url.toString() });
  await client.connect();
  await migrate(drizzle(client), { migrationsFolder: "./drizzle" });
  await client.end();
}
