import Link from "next/link";
import { LockKeyhole, ShieldAlert } from "lucide-react";

type NoModuleAccessProps = {
  homeHref: string;
};

export function NoModuleAccess({ homeHref }: NoModuleAccessProps) {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-8rem)] w-full max-w-3xl items-center justify-center px-4 py-10">
      <div className="w-full rounded-lg border border-darknavy/10 bg-white p-6 text-center shadow-sm sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-md bg-coralpink/10 text-coralpink">
          <ShieldAlert className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-semibold text-darknavy">No permission</h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-darknavy/62">
          You do not have permission to open this page in the current company and branch. Ask an administrator to
          grant access to this module if you need it.
        </p>
        <div className="mx-auto mt-6 flex max-w-md items-center justify-center gap-3 rounded-md border border-darknavy/10 bg-darknavy/5 px-4 py-3 text-left">
          <LockKeyhole className="h-5 w-5 shrink-0 text-darknavy/55" aria-hidden="true" />
          <p className="text-sm text-darknavy/65">Only the modules shown in your sidebar are available to you.</p>
        </div>
        <Link
          href={homeHref}
          className="mt-6 inline-flex h-10 items-center justify-center rounded-md bg-darknavy px-5 text-sm font-semibold text-white transition hover:bg-darknavy/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
        >
          Go to home
        </Link>
      </div>
    </section>
  );
}
