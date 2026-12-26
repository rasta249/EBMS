import { Suspense } from "react";
import { requireRole } from "@/server/auth/session";
import { listPendingOrganizers } from "@/server/services/admin";
import { reviewOrganizerAction } from "@/server/actions/organizers";

async function Content() {
  await requireRole("ADMIN");
  const items = await listPendingOrganizers();
  return (
    <main className="space-y-4 p-8">
      <h1 className="text-2xl font-bold">Organizer approvals</h1>
      {items.length === 0 && <p>No pending requests.</p>}
      {items.map((o) => (
        <section key={o.id} className="space-y-2 rounded border p-4">
          <p className="font-semibold">{o.organizationName}</p>
          <p>
            {o.user.name} · {o.user.email} · {o.phone ?? "no phone"} · email verified:{" "}
            {o.user.emailVerified ? "yes" : "no"}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <form action={reviewOrganizerAction}>
              <input type="hidden" name="id" value={o.id} />
              <input type="hidden" name="decision" value="APPROVED" />
              <button className="rounded bg-green-600 px-3 py-1 text-white">Approve</button>
            </form>
            <form action={reviewOrganizerAction} className="flex gap-2">
              <input type="hidden" name="id" value={o.id} />
              <input type="hidden" name="decision" value="REJECTED" />
              <input name="reason" placeholder="Rejection reason" required minLength={3} className="rounded border p-1" />
              <button className="rounded bg-red-600 px-3 py-1 text-white">Reject</button>
            </form>
          </div>
        </section>
      ))}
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