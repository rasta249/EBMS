import { Suspense } from "react";
import { requireRole } from "@/server/auth/session";

async function Content() {
  const user = await requireRole("ORGANIZER");
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">Organizer area</h1>
      <p>Signed in as {user.email} (role: {String(user.role)})</p>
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