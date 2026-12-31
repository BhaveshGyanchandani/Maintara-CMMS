import { createHash, randomBytes } from "node:crypto";
import { and, eq, isNull, ne } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { invites, memberships, session, user, workOrders } from "@/db/schema";
import { auth } from "../auth";
import { AppError } from "../errors";
import { roles } from "../permissions";
import { Actor, allow, parse, text } from "./common";

const email = z.email().transform((v) => v.toLowerCase());
const roleValue = z.enum(roles);
const password = z.string().min(10, "needs at least 10 characters").max(128);
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

async function issue(organisationId: number, kind: "invite" | "reset", address: string, role: z.infer<typeof roleValue>) {
  const token = randomBytes(32).toString("base64url");
  const hours = kind === "invite" ? 72 : 24;
  // A new link replaces any earlier unused one for the same address.
  await db.delete(invites).where(and(eq(invites.email, address), isNull(invites.usedAt)));
  await db.insert(invites).values({
    organisationId, kind, role, email: address, tokenHash: hash(token),
    expiresAt: new Date(Date.now() + hours * 3_600_000),
  });
  return token;
}

/** Used by the setup command for the first admin. */
export const issueInvite = (organisationId: number, address: string, role: z.infer<typeof roleValue>) =>
  issue(organisationId, "invite", parse(email, address), role);

export async function invite(actor: Actor, input: unknown) {
  allow(actor, "users.manage");
  const values = parse(z.object({ email, role: roleValue }), input);
  const [existing] = await db.select({ id: user.id }).from(user).where(eq(user.email, values.email));
  if (existing) throw new AppError("That email already has an account.");
  return issue(actor.organisationId, "invite", values.email, values.role);
}

async function member(actor: Actor, userId: string) {
  const [found] = await db
    .select({ email: user.email, role: memberships.role, active: memberships.active })
    .from(memberships)
    .innerJoin(user, eq(user.id, memberships.userId))
    .where(and(eq(memberships.userId, userId), eq(memberships.organisationId, actor.organisationId)));
  if (!found) throw new AppError("User not found.");
  return found;
}

export async function resetLink(actor: Actor, userId: string) {
  allow(actor, "users.manage");
  const target = await member(actor, userId);
  return issue(actor.organisationId, "reset", target.email, target.role);
}

export async function updateMember(actor: Actor, userId: string, input: unknown) {
  allow(actor, "users.manage");
  const values = parse(z.object({ role: roleValue, active: z.boolean() }), input);
  // Stops the last admin from locking everyone out.
  if (userId === actor.userId) throw new AppError("Ask another admin to change your own access.");
  await member(actor, userId);
  await db.transaction(async (tx) => {
    await tx.update(memberships).set(values).where(eq(memberships.userId, userId));
    if (!values.active) await tx.delete(session).where(eq(session.userId, userId));
    if (!values.active || values.role === "viewer") {
      await tx.update(workOrders).set({ assigneeId: null }).where(and(eq(workOrders.assigneeId, userId), ne(workOrders.status, "done")));
    }
  });
}

export async function findInvite(token: string) {
  const [found] = await db.select().from(invites).where(eq(invites.tokenHash, hash(token)));
  return found && !found.usedAt && found.expiresAt > new Date() ? found : null;
}

/** Completes an invite (creates the account) or a reset (sets a new password). */
export async function redeem(token: string, input: { name?: unknown; password?: unknown }) {
  const found = await findInvite(token);
  if (!found) throw new AppError("This link has expired or has already been used.");
  const secret = parse(password, input.password);
  const name = found.kind === "invite" ? parse(text, input.name) : "";
  const context = await auth.$context;
  const hashed = await context.password.hash(secret);

  // Claim the link first so it cannot be used twice at once.
  const claimed = await db
    .update(invites)
    .set({ usedAt: new Date() })
    .where(and(eq(invites.id, found.id), isNull(invites.usedAt)))
    .returning({ id: invites.id });
  if (!claimed.length) throw new AppError("This link has already been used.");

  try {
    if (found.kind === "invite") {
      const created = await context.internalAdapter.createUser({ email: found.email, name, emailVerified: true }, { method: "admin" });
      await context.internalAdapter.linkAccount({ userId: created.id, providerId: "credential", accountId: created.id, password: hashed });
      await db.insert(memberships).values({ userId: created.id, organisationId: found.organisationId, role: found.role });
    } else {
      const [existing] = await db.select({ id: user.id }).from(user).where(eq(user.email, found.email));
      await context.internalAdapter.updatePassword(existing.id, hashed);
      await db.delete(session).where(eq(session.userId, existing.id));
    }
  } catch (error) {
    await db.update(invites).set({ usedAt: null }).where(eq(invites.id, found.id));
    throw error;
  }
  return found.email;
}
