import Link from "next/link";

export function PayrollHomePage() {
  return (
    <main className="min-h-screen bg-offwhite px-6 py-12 text-darknavy">
      <div className="mx-auto max-w-5xl rounded-lg border border-darknavy/10 bg-white p-8 shadow-sm">
        <h1 className="font-heading text-3xl font-semibold">Payroll</h1>
        <p className="mt-3 text-sm text-darknavy/70">Payroll features will be available here as they are built.</p>
        <Link className="mt-6 inline-flex text-sm font-semibold text-skyblue hover:underline" href="/workspace/dashboard">
          Return to workspace
        </Link>
      </div>
    </main>
  );
}
