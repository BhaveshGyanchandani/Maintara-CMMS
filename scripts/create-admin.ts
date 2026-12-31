// Usage: npm run create-admin -- you@company.com "Company name" [Time/Zone]
import { db, closeDb } from "../src/db";
import { organisations } from "../src/db/schema";
import { issueInvite } from "../src/lib/service/accounts";

async function main() {
  const [email, company, timezone = Intl.DateTimeFormat().resolvedOptions().timeZone] = process.argv.slice(2);
  if (!email) throw new Error('Usage: npm run create-admin -- you@company.com "Company name" [Time/Zone]');
  new Intl.DateTimeFormat("en", { timeZone: timezone }); // throws on an unknown zone

  let [org] = await db.select().from(organisations).limit(1);
  if (!org) {
    if (!company) throw new Error("Give a company name the first time.");
    [org] = await db.insert(organisations).values({ name: company, timezone }).returning();
  }
  const token = await issueInvite(org.id, email, "admin");
  console.log(`Open this link within 72 hours to set the password:\n${process.env.BETTER_AUTH_URL}/invite/${token}`);
}

main().finally(closeDb);
