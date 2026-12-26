"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

function ResetForm() {
  const token = useSearchParams().get("token");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!token) return <p className="rounded bg-red-100 p-2 text-red-900">This link is invalid or has expired.</p>;
  if (done) {
    return (
      <p className="rounded bg-green-100 p-3 text-green-900">
        Password saved. <Link href="/sign-in" className="underline">Sign in</Link>
      </p>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    const { error } = await authClient.resetPassword({
      newPassword: String(fd.get("password")),
      token: token as string,
    });
    setBusy(false);
    if (error) setError(error.message ?? "Could not save the password");
    else setDone(true);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <input name="password" type="password" placeholder="New password (8+ characters)" required minLength={8} className="w-full rounded border p-2" />
      {error && <p className="rounded bg-red-100 p-2 text-red-900">{error}</p>}
      <button disabled={busy} className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
        {busy ? "Saving..." : "Save password"}
      </button>
    </form>
  );
}

export default function Page() {
  return (
    <main className="mx-auto max-w-md space-y-4 p-8">
      <h1 className="text-2xl font-bold">Set your password</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <ResetForm />
      </Suspense>
    </main>
  );
}