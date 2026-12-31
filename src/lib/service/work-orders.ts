import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { assets, memberships, organisations, schedules, user, workOrderEvents, workOrders } from "@/db/schema";
import { day } from "../dates";
import { AppError } from "../errors";
import { can, canUpdateOrder } from "../permissions";
import { Actor, allow, id, isoDate, level, parse, text } from "./common";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

const assignee = z.string().optional().transform((v) => v || null);
const newOrder = z.object({ title: text, assetId: id, priority: level, due: isoDate, assigneeId: assignee });

export const statusLabels = { open: "Open", in_progress: "In progress", done: "Done" } as const;
const status = z.enum(["open", "in_progress", "done"]);

async function checkAssignee(tx: Tx, actor: Actor, userId: string) {
  const [member] = await tx
    .select({ name: user.name, role: memberships.role })
    .from(memberships)
    .innerJoin(user, eq(user.id, memberships.userId))
    .where(and(eq(memberships.userId, userId), eq(memberships.organisationId, actor.organisationId), eq(memberships.active, true)));
  if (!member || member.role === "viewer") throw new AppError("That person cannot be assigned work.");
  return member.name;
}

async function insertOrder(tx: Tx, actor: Actor, values: z.infer<typeof newOrder> & { scheduleId?: number }) {
  const [asset] = await tx
    .select({ id: assets.id })
    .from(assets)
    .where(and(eq(assets.id, values.assetId), eq(assets.organisationId, actor.organisationId)));
  if (!asset) throw new AppError("Asset not found.");
  if (values.assigneeId) {
    allow(actor, "workOrder.assign");
    await checkAssignee(tx, actor, values.assigneeId);
  }
  // The row lock taken by this update keeps numbers unique under concurrency.
  const [{ number }] = await tx
    .update(organisations)
    .set({ lastWorkOrder: sql`${organisations.lastWorkOrder} + 1` })
    .where(eq(organisations.id, actor.organisationId))
    .returning({ number: organisations.lastWorkOrder });
  const [order] = await tx
    .insert(workOrders)
    .values({ ...values, number, organisationId: actor.organisationId, createdById: actor.userId })
    .returning();
  await tx.insert(workOrderEvents).values({ workOrderId: order.id, userId: actor.userId, kind: "created", detail: "Created" });
  return order;
}

export async function createWorkOrder(actor: Actor, input: unknown) {
  allow(actor, "workOrder.create");
  const values = parse(newOrder, input);
  return db.transaction((tx) => insertOrder(tx, actor, values));
}

export async function raiseFromSchedule(actor: Actor, scheduleId: unknown) {
  allow(actor, "workOrder.create");
  const wanted = parse(id, scheduleId);
  return db.transaction(async (tx) => {
    const [schedule] = await tx
      .select()
      .from(schedules)
      .where(and(eq(schedules.id, wanted), eq(schedules.organisationId, actor.organisationId)))
      .for("update");
    if (!schedule) throw new AppError("Schedule not found.");
    const [outstanding] = await tx
      .select({ number: workOrders.number })
      .from(workOrders)
      .where(and(eq(workOrders.scheduleId, schedule.id), eq(workOrders.scheduleAdvanced, false)));
    if (outstanding) throw new AppError(`WO-${outstanding.number} is already raised for this schedule.`);
    return insertOrder(tx, actor, {
      title: schedule.task,
      assetId: schedule.assetId,
      priority: "medium",
      due: schedule.nextDue,
      assigneeId: null,
      scheduleId: schedule.id,
    });
  });
}

/** Loads and locks an order belonging to the actor's organisation. */
async function lockOrder(tx: Tx, actor: Actor, orderId: unknown) {
  const [order] = await tx
    .select()
    .from(workOrders)
    .where(and(eq(workOrders.id, parse(id, orderId)), eq(workOrders.organisationId, actor.organisationId)))
    .for("update");
  if (!order) throw new AppError("Work order not found.");
  return order;
}

export async function setStatus(actor: Actor, orderId: unknown, next: unknown) {
  const value = parse(status, next);
  return db.transaction(async (tx) => {
    const order = await lockOrder(tx, actor, orderId);
    if (!canUpdateOrder(actor, order)) throw new AppError("You can only update work orders assigned to you.");
    if (order.status === value) return;
    const advance = value === "done" && order.scheduleId !== null && !order.scheduleAdvanced;
    if (advance) {
      const [org] = await tx.select().from(organisations).where(eq(organisations.id, actor.organisationId));
      const [schedule] = await tx.select().from(schedules).where(eq(schedules.id, order.scheduleId!));
      await tx.update(schedules).set({ nextDue: day(org.timezone, schedule.everyDays) }).where(eq(schedules.id, schedule.id));
    }
    await tx
      .update(workOrders)
      .set({
        status: value,
        completedAt: value === "done" ? new Date() : null,
        scheduleAdvanced: order.scheduleAdvanced || advance,
      })
      .where(eq(workOrders.id, order.id));
    await tx.insert(workOrderEvents).values({
      workOrderId: order.id,
      userId: actor.userId,
      kind: "status",
      detail: `${statusLabels[order.status]} → ${statusLabels[value]}`,
    });
  });
}

export async function assign(actor: Actor, orderId: unknown, userId: unknown) {
  allow(actor, "workOrder.assign");
  const next = parse(assignee, userId);
  return db.transaction(async (tx) => {
    const order = await lockOrder(tx, actor, orderId);
    if (order.assigneeId === next) return;
    const name = next ? await checkAssignee(tx, actor, next) : null;
    await tx.update(workOrders).set({ assigneeId: next }).where(eq(workOrders.id, order.id));
    await tx.insert(workOrderEvents).values({
      workOrderId: order.id,
      userId: actor.userId,
      kind: "assigned",
      detail: name ? `Assigned to ${name}` : "Unassigned",
    });
  });
}

export async function comment(actor: Actor, orderId: unknown, body: unknown) {
  const detail = parse(z.string().trim().min(1, "is required").max(2000), body);
  return db.transaction(async (tx) => {
    const order = await lockOrder(tx, actor, orderId);
    if (!can(actor.role, "workOrder.update") || !canUpdateOrder(actor, order)) {
      throw new AppError("You can only comment on work orders assigned to you.");
    }
    await tx.insert(workOrderEvents).values({ workOrderId: order.id, userId: actor.userId, kind: "comment", detail });
  });
}
