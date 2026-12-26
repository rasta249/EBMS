import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export type ActionResult = { ok: true } | { ok: false; error: string };

export const organizerSignupSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email(),
  password: z.string().min(8).max(128),
  organizationName: z.string().trim().min(2).max(150),
  phone: z.string().trim().max(30).optional(),
});

// Creates the account through Better Auth (hashing + verification email),
// then marks it as an Organizer with a PENDING profile (F4, D6).
export async function registerOrganizer(raw: unknown): Promise<ActionResult> {
  const parsed = organizerSignupSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const { name, email, password, organizationName, phone } = parsed.data;

  try {
    await auth.api.signUpEmail({ body: { name, email, password } });
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Sign-up failed" };
  }

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) return { ok: false, error: "Account was not created" };

  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { role: "ORGANIZER" } }),
    prisma.organizerProfile.create({
      data: { userId: user.id, organizationName, phone: phone || null },
    }),
  ]);
  return { ok: true };
}