import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { closeDb, db } from "@/db";
import { assets, organisations, parts, schedules, user, workOrderEvents, workOrders } from "@/db/schema";
import { auth } from "@/lib/auth";
import { day } from "@/lib/dates";
import { can, Permission, Role, roles } from "@/lib/permissions";
import { findInvite, invite, issueInvite, redeem, resetLink, updateMember } from "@/lib/service/accounts";
import { Actor } from "@/lib/service/common";
import { addPart, moveStock, saveAsset, saveSchedule, setAssetStatus } from "@/lib/service/records";
import { assign, comment, createWorkOrder, raiseFromSchedule, setStatus } from "@/lib/service/work-orders";

const password = randomBytes(12).toString("base64url");
const actors = {} as Record<Role, Actor>;
let assetId: number;
const order = () => ({ title: "Job", assetId, priority: "low", due: "2030-01-01" });

beforeAll(async () => {
  const [org] = await db.insert(organisations).values({ name: "Test", timezone: "Asia/Kolkata" }).returning();
  for (const role of roles) {
    const email = `${role}@example.test`;
    await redeem(await issueInvite(org.id, email, role), { name: role, password });
    const [row] = await db.select().from(user).where(eq(user.email, email));
    actors[role] = { userId: row.id, organisationId: org.id, role };
  }
  await saveAsset(actors.admin, { code: "T-1", name: "Pump", location: "Here", criticality: "low" });
  [{ id: assetId }] = await db.select().from(assets);
});
afterAll(closeDb);

describe("role table", () => {
  const table: [Permission, string][] = [
    ["view", "AMTV"], ["workOrder.create", "AMT"], ["workOrder.assign", "AM"], ["asset.edit", "AM"],
    ["schedule.edit", "AM"], ["asset.status", "AMT"], ["part.use", "AMT"], ["part.manage", "AM"], ["users.manage", "A"],
  ];
  it.each(table)("%s is allowed for %s", (permission, allowed) => {
    expect(roles.filter((r) => can(r, permission)).map((r) => r[0].toUpperCase()).join("")).toBe(allowed);
  });
});

describe("server-side enforcement", () => {
  it("refuses viewers every change", async () => {
    const v = actors.viewer;
    await expect(createWorkOrder(v, order())).rejects.toThrow("role");
    await expect(setAssetStatus(v, assetId, "down")).rejects.toThrow("role");
    await expect(moveStock(v, 1, -1)).rejects.toThrow("role");
    await expect(invite(v, { email: "x@example.test", role: "admin" })).rejects.toThrow("role");
  });

  it("limits technicians to orders assigned to them", async () => {
    const t = actors.technician;
    const created = await createWorkOrder(t, order());
    await expect(setStatus(t, created.id, "done")).rejects.toThrow("assigned to you");
    await expect(comment(t, created.id, "hi")).rejects.toThrow("assigned to you");
    await expect(assign(t, created.id, t.userId)).rejects.toThrow("role");
    await expect(createWorkOrder(t, { ...order(), assigneeId: t.userId })).rejects.toThrow("role");
    await assign(actors.manager, created.id, t.userId);
    await setStatus(t, created.id, "done");
    await comment(t, created.id, "Replaced the seal");
    const history = await db.select().from(workOrderEvents).where(eq(workOrderEvents.workOrderId, created.id));
    expect(history.map((e) => e.kind)).toEqual(["created", "assigned", "status", "comment"]);
  });

  it("will not assign work to a viewer or reach another organisation", async () => {
    await expect(createWorkOrder(actors.admin, { ...order(), assigneeId: actors.viewer.userId })).rejects.toThrow("cannot be assigned");
    const outsider = { ...actors.admin, organisationId: 999 };
    await expect(createWorkOrder(outsider, order())).rejects.toThrow("Asset not found");
  });

  it("numbers concurrent orders uniquely", async () => {
    const made = await Promise.all(Array.from({ length: 5 }, () => createWorkOrder(actors.admin, order())));
    expect(new Set(made.map((o) => o.number)).size).toBe(5);
  });
});

describe("maintenance and stock", () => {
  it("advances a schedule once, and allows only one open order", async () => {
    await saveSchedule(actors.admin, { task: "Grease", assetId, everyDays: 30, nextDue: "2030-01-01" });
    const [schedule] = await db.select().from(schedules);
    const first = await raiseFromSchedule(actors.technician, schedule.id);
    await expect(raiseFromSchedule(actors.admin, schedule.id)).rejects.toThrow("already raised");
    await setStatus(actors.admin, first.id, "done");
    const nextDue = async () => (await db.select().from(schedules))[0].nextDue;
    expect(await nextDue()).toBe(day("Asia/Kolkata", 30));

    await db.update(schedules).set({ nextDue: "2031-01-01" });
    await setStatus(actors.admin, first.id, "open");
    await setStatus(actors.admin, first.id, "done");
    expect(await nextDue()).toBe("2031-01-01");
    await raiseFromSchedule(actors.admin, schedule.id);
  });

  it("never lets stock go negative", async () => {
    await addPart(actors.admin, { name: "Seal", stock: 1, reorderAt: 0 });
    const [part] = await db.select().from(parts);
    const results = await Promise.allSettled([moveStock(actors.technician, part.id, -1), moveStock(actors.technician, part.id, -1)]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    await expect(moveStock(actors.technician, part.id, 5)).rejects.toThrow("role");
  });

  it("uses the organisation's date, not the server's", () => {
    expect(day("Asia/Kolkata", 0, new Date("2026-12-31T20:00:00Z"))).toBe("2027-01-01");
  });
});

describe("accounts", () => {
  const signIn = (email: string, pass: string) => auth.api.signInEmail({ body: { email, password: pass } });

  it("has no public sign-up", async () => {
    await expect(auth.api.signUpEmail({ body: { email: "new@example.test", password, name: "New" } })).rejects.toThrow();
  });

  it("signs in, and links work only once", async () => {
    await expect(signIn("admin@example.test", password)).resolves.toBeTruthy();
    const token = await invite(actors.admin, { email: "extra@example.test", role: "viewer" });
    await redeem(token, { name: "Extra", password });
    expect(await findInvite(token)).toBeNull();
    await expect(redeem(token, { name: "Again", password })).rejects.toThrow("expired or has already been used");
  });

  it("resets a password", async () => {
    const next = randomBytes(12).toString("base64url");
    await redeem(await resetLink(actors.admin, actors.viewer.userId), { password: next });
    await expect(signIn("viewer@example.test", password)).rejects.toThrow();
    await expect(signIn("viewer@example.test", next)).resolves.toBeTruthy();
  });

  it("unassigns open work when someone is deactivated, and protects your own access", async () => {
    const created = await createWorkOrder(actors.admin, { ...order(), assigneeId: actors.technician.userId });
    await updateMember(actors.admin, actors.technician.userId, { role: "technician", active: false });
    const [after] = await db.select().from(workOrders).where(eq(workOrders.id, created.id));
    expect(after.assigneeId).toBeNull();
    await expect(signIn("technician@example.test", password)).rejects.toThrow();
    await expect(updateMember(actors.admin, actors.admin.userId, { role: "viewer", active: true })).rejects.toThrow("another admin");
  });
});
