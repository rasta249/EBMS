import { Suspense } from "react";
import Link from "next/link";
import { requireRole } from "@/server/auth/session";

async function Content() {
  const user = await requireRole("ADMIN");
  return (
    <main className="space-y-3 p-8">
      <h1 className="text-2xl font-bold">Admin area</h1>
      <p>Signed in as {user.email} (role: {String(user.role)})</p>
      <ul className="list-disc pl-6">
        <li><Link className="underline" href="/admin/organizers">Organizer approvals</Link></li>
        <li><Link className="underline" href="/admin/employees">Authorized Employees</Link></li>
      </ul>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<p className="p-8">Loading...</p>}>
      <Content />
    </Suspense>
  );
}