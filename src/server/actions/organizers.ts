"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/server/auth/session";
import { registerOrganizer, type ActionResult } from "@/server/services/organizers";
import { createEmployee, reviewOrganizer } from "@/server/services/admin";

const str = (v: FormDataEntryValue | null) => (typeof v === "string" ? v : "");

export async function registerOrganizerAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  return registerOrganizer({
    name: str(formData.get("name")),
    email: str(formData.get("email")),
    password: str(formData.get("password")),
    organizationName: str(formData.get("organizationName")),
    phone: str(formData.get("phone")),
  });
}

export async function reviewOrganizerAction(formData: FormData): Promise<void> {
  const admin = await requireRole("ADMIN");
  const decision = str(formData.get("decision")) === "APPROVED" ? "APPROVED" : "REJECTED";
  await reviewOrganizer(admin.id, str(formData.get("id")), decision, str(formData.get("reason")));
  revalidatePath("/admin/organizers");
}

export async function createEmployeeAction(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const admin = await requireRole("ADMIN");
  const result = await createEmployee(admin.id, {
    name: str(formData.get("name")),
    email: str(formData.get("email")),
  });
  if (result.ok) revalidatePath("/admin/employees");
  return result;
}