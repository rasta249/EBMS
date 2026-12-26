"use client";

import { useActionState } from "react";
import { registerOrganizerAction } from "@/server/actions/organizers";
import type { ActionResult } from "@/server/services/organizers";

export default function Page() {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(
    registerOrganizerAction,
    null,
  );

  return (
    <main className="mx-auto max-w-md space-y-4 p-8">
      <h1 className="text-2xl font-bold">Become an Organizer</h1>
      {state?.ok ? (
        <p className="rounded bg-green-100 p-3 text-green-900">
          Account created. Verify your email first (development: the link is printed in the server
          terminal), then sign in. An Admin must approve your account before you can publish events.
        </p>
      ) : (
        <form action={action} className="space-y-3">
          <input name="name" placeholder="Full name" required className="w-full rounded border p-2" />
          <input name="organizationName" placeholder="Organization name" required className="w-full rounded border p-2" />
          <input name="email" type="email" placeholder="Email" required className="w-full rounded border p-2" />
          <input name="phone" placeholder="Phone (optional)" className="w-full rounded border p-2" />
          <input name="password" type="password" placeholder="Password (8+ characters)" required className="w-full rounded border p-2" />
          {state && !state.ok && <p className="rounded bg-red-100 p-2 text-red-900">{state.error}</p>}
          <button disabled={pending} className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
            {pending ? "Creating..." : "Create Organizer account"}
          </button>
        </form>
      )}
    </main>
  );
}