"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Result } from "@/components/action-form";
import { auth } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import * as accounts from "@/lib/service/accounts";
import type { Actor } from "@/lib/service/common";
import * as records from "@/lib/service/records";
import * as orders from "@/lib/service/work-orders";
import { requireMember } from "@/lib/session";

/** Authenticates, runs the change, and turns expected problems into a message. */
async function run(change: (actor: Actor) => Promise<string | void | unknown>, link = false): Promise<Result> {
  const { actor } = await requireMember();
  try {
    const value = await change(actor);
    revalidatePath("/app", "layout");
    return { ok: Date.now(), link: link ? `${process.env.BETTER_AUTH_URL}/invite/${value}` : undefined };
  } catch (error) {
    if (error instanceof AppError) return { error: error.message };
    throw error;
  }
}

const values = (data: FormData) => Object.fromEntries(data);

export async function createWorkOrder(_: Result, data: FormData) {
  return run((a) => orders.createWorkOrder(a, values(data)));
}
export async function raiseFromSchedule(_: Result, data: FormData) {
  return run((a) => orders.raiseFromSchedule(a, data.get("scheduleId")));
}
export async function setStatus(_: Result, data: FormData) {
  return run((a) => orders.setStatus(a, data.get("orderId"), data.get("status")));
}
export async function assign(_: Result, data: FormData) {
  return run((a) => orders.assign(a, data.get("orderId"), data.get("assigneeId")));
}
export async function comment(_: Result, data: FormData) {
  return run((a) => orders.comment(a, data.get("orderId"), data.get("body")));
}
export async function saveAsset(_: Result, data: FormData) {
  return run((a) => records.saveAsset(a, values(data), data.get("id")));
}
export async function setAssetStatus(_: Result, data: FormData) {
  return run((a) => records.setAssetStatus(a, data.get("id"), data.get("status")));
}
export async function saveSchedule(_: Result, data: FormData) {
  return run((a) => records.saveSchedule(a, values(data), data.get("id")));
}
export async function addPart(_: Result, data: FormData) {
  return run((a) => records.addPart(a, values(data)));
}
export async function moveStock(_: Result, data: FormData) {
  const quantity = Number(data.get("quantity"));
  const change = data.get("direction") === "use" ? -quantity : quantity;
  return run((a) => records.moveStock(a, data.get("partId"), change, data.get("orderNumber")));
}
export async function invite(_: Result, data: FormData) {
  return run((a) => accounts.invite(a, values(data)), true);
}
export async function resetLink(_: Result, data: FormData) {
  return run((a) => accounts.resetLink(a, String(data.get("userId"))), true);
}
export async function updateMember(_: Result, data: FormData) {
  return run((a) =>
    accounts.updateMember(a, String(data.get("userId")), {
      role: data.get("role"),
      active: data.get("active") === "on",
    }),
  );
}
export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/signin");
}
