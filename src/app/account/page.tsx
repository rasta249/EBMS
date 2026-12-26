import { Suspense } from "react";
import { requireUser } from "@/server/auth/session";
import { SignOutButton } from "./sign-out-button";

async function Content() {
  const user = await requireUser();
  return (
    <main className="space-y-3 p-8">
      <h1 className="text-2xl font-bold">My account</h1>
      <p>Signed in as {user.email} (role: {String(user.role)})</p>
      <SignOutButton />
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