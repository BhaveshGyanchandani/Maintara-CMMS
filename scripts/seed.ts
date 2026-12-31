// Sample company for local development only.
import { closeDb, db } from "../src/db";
import { organisations } from "../src/db/schema";
import { day } from "../src/lib/dates";
import { issueInvite, redeem } from "../src/lib/service/accounts";
import { Actor } from "../src/lib/service/common";
import { addPart, saveAsset, saveSchedule, setAssetStatus } from "../src/lib/service/records";
import { createWorkOrder, setStatus } from "../src/lib/service/work-orders";
import { roles } from "../src/lib/permissions";
import { eq } from "drizzle-orm";
import { assets, user } from "../src/db/schema";

async function main() {
  const password = process.env.SEED_PASSWORD;
  if (!password) throw new Error("SEED_PASSWORD is not set. Run npm run setup:env.");
  if (!/@(127\.0\.0\.1|localhost)[:/]/.test(process.env.DATABASE_URL ?? "")) throw new Error("Seeding is for local databases only.");
  if ((await db.select().from(organisations).limit(1)).length) return console.log("Database already has data; nothing seeded.");

  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const [org] = await db.insert(organisations).values({ name: "Sample Works", timezone: zone }).returning();
  const actors = {} as Record<(typeof roles)[number], Actor>;
  for (const role of roles) {
    const email = `${role}@example.test`;
    await redeem(await issueInvite(org.id, email, role), { name: `Sample ${role}`, password });
    const [created] = await db.select().from(user).where(eq(user.email, email));
    actors[role] = { userId: created.id, organisationId: org.id, role };
  }
  const { admin, technician } = actors;

  for (const [code, name, location, criticality] of [
    ["A-101", "Air compressor 1", "Utility room", "high"],
    ["A-102", "Conveyor line 2", "Packing hall", "high"],
    ["A-103", "Cooling tower pump", "Roof", "medium"],
    ["A-104", "Forklift 3", "Warehouse", "low"],
  ]) await saveAsset(admin, { code, name, location, criticality });

  const byCode = new Map((await db.select().from(assets)).map((a) => [a.code, a.id]));
  const [compressor, conveyor, pump, forklift] = ["A-101", "A-102", "A-103", "A-104"].map((c) => byCode.get(c)!);
  await setAssetStatus(admin, conveyor, "down");

  const belt = await createWorkOrder(admin, { title: "Replace torn conveyor belt", assetId: conveyor, priority: "high", due: day(zone, -1), assigneeId: technician.userId });
  await setStatus(technician, belt.id, "in_progress");
  await createWorkOrder(admin, { title: "Investigate pump vibration", assetId: pump, priority: "medium", due: day(zone, 3) });

  await saveSchedule(admin, { task: "Change compressor oil and filter", assetId: compressor, everyDays: 90, nextDue: day(zone, 2) });
  await saveSchedule(admin, { task: "Grease pump bearings", assetId: pump, everyDays: 30, nextDue: day(zone, 12) });
  await saveSchedule(admin, { task: "Forklift safety inspection", assetId: forklift, everyDays: 180, nextDue: day(zone, 45) });

  await addPart(admin, { name: "Compressor oil filter", stock: 6, reorderAt: 4 });
  await addPart(admin, { name: "Conveyor belt, 600 mm", stock: 0, reorderAt: 1 });
  await addPart(admin, { name: "Bearing 6205", stock: 3, reorderAt: 8 });
  console.log(`Seeded ${roles.map((r) => `${r}@example.test`).join(", ")}. Password: SEED_PASSWORD in .env`);
}

main().finally(closeDb);
