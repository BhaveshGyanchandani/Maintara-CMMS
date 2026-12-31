import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { assets, memberships, user, workOrders } from "@/db/schema";

export const listAssets = (organisationId: number) =>
  db.select().from(assets).where(eq(assets.organisationId, organisationId)).orderBy(asc(assets.code));

export const listMembers = (organisationId: number) =>
  db
    .select({ id: user.id, name: user.name, email: user.email, role: memberships.role, active: memberships.active })
    .from(memberships)
    .innerJoin(user, eq(user.id, memberships.userId))
    .where(eq(memberships.organisationId, organisationId))
    .orderBy(asc(user.name));

export const listOrders = (organisationId: number, number?: number) =>
  db
    .select({ order: workOrders, asset: assets.name, assignee: user.name })
    .from(workOrders)
    .innerJoin(assets, eq(assets.id, workOrders.assetId))
    .leftJoin(user, eq(user.id, workOrders.assigneeId))
    .where(and(eq(workOrders.organisationId, organisationId), number ? eq(workOrders.number, number) : undefined))
    .orderBy(desc(workOrders.number));
