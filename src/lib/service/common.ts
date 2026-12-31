import { z } from "zod";
import { AppError } from "../errors";
import { can, Permission, Role } from "../permissions";

export type Actor = { userId: string; organisationId: number; role: Role };

export function allow(actor: Actor, permission: Permission) {
  if (!can(actor.role, permission)) throw new AppError("Your role does not allow that.");
}

export function parse<T extends z.ZodType>(schema: T, input: unknown): z.infer<T> {
  const result = schema.safeParse(input);
  if (!result.success) {
    const issue = result.error.issues[0];
    throw new AppError(`${issue.path.join(".") || "Input"}: ${issue.message}`);
  }
  return result.data;
}

export const text = z.string().trim().min(1, "is required").max(120);
export const id = z.coerce.number().int().positive();
export const isoDate = z.iso.date();
export const level = z.enum(["low", "medium", "high"]);
export const count = z.coerce.number().int().min(0).max(1_000_000);
