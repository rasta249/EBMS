"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

function SignInForm() {
  const router = useRouter();
  const params = useSearchParams();
  const rawNext = params.get("next") ?? "/account";
  // Only allow in-site paths to avoid open redirects.
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/account";
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    const { error } = await authClient.signIn.email({
      email: String(fd.get("email")),
      password: String(fd.get("password")),
    });
    setBusy(false);
    if (error) {
      setError(error.message ?? "Sign-in failed");
      return;
    }
    router.push(next);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <input name="email" type="email" placeholder="Email" required className="w-full rounded border p-2" />
      <input name="password" type="password" placeholder="Password" required className="w-full rounded border p-2" />
      {error && <p className="rounded bg-red-100 p-2 text-red-900">{error}</p>}
      <button disabled={busy} className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
        {busy ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}

export default function Page() {
  return (
    <main className="mx-auto max-w-md space-y-4 p-8">
      <h1 className="text-2xl font-bold">Sign in</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <SignInForm />
      </Suspense>
    </main>
  );
}