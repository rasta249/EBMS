import { Suspense } from "react";
import { requireRole } from "@/server/auth/session";
import { listEmployees } from "@/server/services/admin";
import { EmployeeForm } from "./employee-form";

async function Content() {
  await requireRole("ADMIN");
  const employees = await listEmployees();
  return (
    <main className="space-y-6 p-8">
      <h1 className="text-2xl font-bold">Authorized Employees</h1>
      <EmployeeForm />
      <ul className="list-disc pl-6">
        {employees.length === 0 && <li>No employees yet.</li>}
        {employees.map((e) => (
          <li key={e.id}>{e.name} · {e.email} · {e.status}</li>
        ))}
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