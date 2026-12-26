import { cache } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { auth } from "@/lib/auth";

// Reads the session from the database once per request.
export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});

// Any signed-in, active user.
export async function requireUser() {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  if (session.user.status === "SUSPENDED") redirect("/sign-in?suspended=1");
  return session.user;
}

// Signed-in user with one of the allowed roles. Other roles get a 404 page,
// so the existence of admin/organizer areas is not revealed.
export async function requireRole(...roles: Role[]) {
  const user = await requireUser();
  if (!roles.includes(user.role as Role)) notFound();
  return user;
}