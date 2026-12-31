import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/db";
import { memberships, organisations } from "@/db/schema";
import { auth } from "./auth";
import { day } from "./dates";
import { Actor } from "./service/common";

/** The signed-in member. Every page and action under /app calls this. */
export const requireMember = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/signin");
  const [found] = await db
    .select({ membership: memberships, organisation: organisations })
    .from(memberships)
    .innerJoin(organisations, eq(organisations.id, memberships.organisationId))
    .where(eq(memberships.userId, session.user.id));
  if (!found?.membership.active) redirect("/signin");
  const actor: Actor = {
    userId: session.user.id,
    organisationId: found.organisation.id,
    role: found.membership.role,
  };
  return { actor, name: session.user.name, organisation: found.organisation, today: day(found.organisation.timezone) };
});
