"use client";

import { useActionState } from "react";
import { createEmployeeAction } from "@/server/actions/organizers";
import type { ActionResult } from "@/server/services/organizers";

export function EmployeeForm() {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(
    createEmployeeAction,
    null,
  );
  return (
    <form action={action} className="max-w-md space-y-3">
      <input name="name" placeholder="Employee name" required className="w-full rounded border p-2" />
      <input name="email" type="email" placeholder="Employee email" required className="w-full rounded border p-2" />
      {state?.ok && (
        <p className="rounded bg-green-100 p-2 text-green-900">
          Employee created. The activation link was sent (development: printed in the server terminal).
        </p>
      )}
      {state && !state.ok && <p className="rounded bg-red-100 p-2 text-red-900">{state.error}</p>}
      <button disabled={pending} className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
        {pending ? "Creating..." : "Create employee"}
      </button>
    </form>
  );
}