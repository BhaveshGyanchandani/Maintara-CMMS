import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { google } from "./google";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  // Invite only: accounts are created by src/lib/service/accounts.ts.
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 10 },
  // Google only signs in people who already have an account; it never creates one.
  socialProviders: google ? { google } : {},
  // Kept in the database so the limit holds across restarts and serverless instances.
  rateLimit: { storage: "database" },
  databaseHooks: {
    session: {
      create: {
        // Deactivated people cannot start a session.
        before: async (session) => {
          const [member] = await db.select().from(schema.memberships).where(eq(schema.memberships.userId, session.userId));
          return member?.active ? undefined : false;
        },
      },
    },
  },
  plugins: [nextCookies()],
});
