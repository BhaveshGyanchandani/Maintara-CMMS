"use server";

import { redirect } from "next/navigation";
import type { Result } from "@/components/action-form";
import { AppError } from "@/lib/errors";
import { redeem } from "@/lib/service/accounts";

export async function accept(_: Result, data: FormData): Promise<Result> {
  try {
    await redeem(String(data.get("token")), { name: data.get("name"), password: data.get("password") });
  } catch (error) {
    if (error instanceof AppError) return { error: error.message };
    throw error;
  }
  redirect("/signin");
}
