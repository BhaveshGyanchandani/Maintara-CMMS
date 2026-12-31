import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { assets, parts, schedules, stockMovements, workOrders } from "@/db/schema";
import { AppError } from "../errors";
import { Actor, allow, count, id, isoDate, level, parse, text } from "./common";

const asset = z.object({ code: text, name: text, location: text, criticality: level });
const schedule = z.object({ task: text, assetId: id, everyDays: z.coerce.number().int().min(1).max(3650), nextDue: isoDate });
const part = z.object({ name: text, stock: count, reorderAt: count });

/** Creates an asset, or edits it when `assetId` is given. */
export async function saveAsset(actor: Actor, input: unknown, assetId?: unknown) {
  allow(actor, "asset.edit");
  const values = parse(asset, input);
  const existing = assetId ? parse(id, assetId) : null;
  const [clash] = await db
    .select({ id: assets.id })
    .from(assets)
    .where(and(eq(assets.organisationId, actor.organisationId), eq(assets.code, values.code)));
  if (clash && clash.id !== existing) throw new AppError(`Code ${values.code} is already in use.`);
  if (existing === null) {
    await db.insert(assets).values({ ...values, organisationId: actor.organisationId });
  } else {
    await db.update(assets).set(values).where(and(eq(assets.id, existing), eq(assets.organisationId, actor.organisationId)));
  }
}

export async function setAssetStatus(actor: Actor, assetId: unknown, status: unknown) {
  allow(actor, "asset.status");
  await db
    .update(assets)
    .set({ status: parse(z.enum(["running", "down"]), status) })
    .where(and(eq(assets.id, parse(id, assetId)), eq(assets.organisationId, actor.organisationId)));
}

export async function saveSchedule(actor: Actor, input: unknown, scheduleId?: unknown) {
  allow(actor, "schedule.edit");
  const values = parse(schedule, input);
  const [owned] = await db
    .select({ id: assets.id })
    .from(assets)
    .where(and(eq(assets.id, values.assetId), eq(assets.organisationId, actor.organisationId)));
  if (!owned) throw new AppError("Asset not found.");
  if (!scheduleId) {
    await db.insert(schedules).values({ ...values, organisationId: actor.organisationId });
  } else {
    await db
      .update(schedules)
      .set(values)
      .where(and(eq(schedules.id, parse(id, scheduleId)), eq(schedules.organisationId, actor.organisationId)));
  }
}

export async function addPart(actor: Actor, input: unknown) {
  allow(actor, "part.manage");
  const values = parse(part, input);
  await db.transaction(async (tx) => {
    const [created] = await tx.insert(parts).values({ ...values, organisationId: actor.organisationId }).returning();
    if (values.stock) await tx.insert(stockMovements).values({ partId: created.id, userId: actor.userId, change: values.stock });
  });
}

/** Negative change is parts used; positive is a delivery or correction. */
export async function moveStock(actor: Actor, partId: unknown, change: unknown, orderNumber?: unknown) {
  const amount = parse(z.coerce.number().int().min(-10_000).max(10_000), change);
  if (amount === 0) throw new AppError("Enter a quantity other than zero.");
  allow(actor, amount < 0 ? "part.use" : "part.manage");
  const wanted = parse(id, partId);
  const number = orderNumber ? parse(id, orderNumber) : null;

  await db.transaction(async (tx) => {
    let workOrderId: number | null = null;
    if (number !== null) {
      const [order] = await tx
        .select({ id: workOrders.id })
        .from(workOrders)
        .where(and(eq(workOrders.number, number), eq(workOrders.organisationId, actor.organisationId)));
      if (!order) throw new AppError(`WO-${number} does not exist.`);
      workOrderId = order.id;
    }
    // The condition is checked in the same statement, so two people cannot take the last one.
    const updated = await tx
      .update(parts)
      .set({ stock: sql`${parts.stock} + ${amount}` })
      .where(and(eq(parts.id, wanted), eq(parts.organisationId, actor.organisationId), sql`${parts.stock} + ${amount} >= 0`))
      .returning({ id: parts.id });
    if (!updated.length) throw new AppError("Not enough stock.");
    await tx.insert(stockMovements).values({ partId: wanted, workOrderId, userId: actor.userId, change: amount });
  });
}
