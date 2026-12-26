import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import type { ActionResult } from "./organizers";

export async function listPendingOrganizers() {
  return prisma.organizerProfile.findMany({
    where: { approvalStatus: "PENDING" },
    include: { user: { select: { name: true, email: true, emailVerified: true, createdAt: true } } },
    orderBy: { user: { createdAt: "asc" } },
  });
}

// Admin approves or rejects an Organizer (rejection needs a reason).
export async function reviewOrganizer(
  adminId: string,
  profileId: string,
  decision: "APPROVED" | "REJECTED",
  reason?: string,
): Promise<ActionResult> {
  const cleanReason = reason?.trim();
  if (decision === "REJECTED" && (!cleanReason || cleanReason.length < 3)) {
    return { ok: false, error: "A rejection reason is required" };
  }
  // updateMany with the PENDING condition prevents deciding the same request twice.
  const result = await prisma.organizerProfile.updateMany({
    where: { id: profileId, approvalStatus: "PENDING" },
    data: {
      approvalStatus: decision,
      rejectionReason: decision === "REJECTED" ? cleanReason : null,
      reviewedById: adminId,
      reviewedAt: new Date(),
    },
  });
  if (result.count === 0) return { ok: false, error: "Request not found or already decided" };

  await prisma.auditLog.create({
    data: {
      actorId: adminId,
      action: decision === "APPROVED" ? "ORGANIZER_APPROVED" : "ORGANIZER_REJECTED",
      entity: "OrganizerProfile",
      entityId: profileId,
      details: cleanReason ? { reason: cleanReason } : undefined,
    },
  });
  return { ok: true };
}

export const employeeSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email(),
});

export async function listEmployees() {
  return prisma.user.findMany({
    where: { role: "EMPLOYEE" },
    select: { id: true, name: true, email: true, status: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
}

// Admin creates an Authorized Employee without a password; the employee receives a link
// to set one (the reset-password flow doubles as account activation).
export async function createEmployee(adminId: string, raw: unknown): Promise<ActionResult> {
  const parsed = employeeSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const { name } = parsed.data;
  const email = parsed.data.email.toLowerCase();

  if (await prisma.user.findUnique({ where: { email } })) {
    return { ok: false, error: "This email is already registered" };
  }

  // emailVerified is true because the employee can only sign in after setting a password
  // through the emailed link, which proves ownership of the address.
  const user = await prisma.user.create({
    data: { name, email, role: "EMPLOYEE", emailVerified: true, preferredLocale: "ar" },
  });
  await prisma.auditLog.create({
    data: { actorId: adminId, action: "EMPLOYEE_CREATED", entity: "User", entityId: user.id },
  });

  try {
    await auth.api.requestPasswordReset({ body: { email, redirectTo: "/reset-password" } });
  } catch {
    return { ok: false, error: "Account created, but the activation email could not be sent" };
  }
  return { ok: true };
}