import { ShieldCheck } from "lucide-react";

export function UserRoleEmptyState() {
  return (
    <div className="grid min-h-48 place-items-center rounded-lg border border-dashed border-darknavy/15 bg-white px-6 py-10 text-center">
      <div>
        <ShieldCheck className="mx-auto h-8 w-8 text-darknavy/35" aria-hidden="true" />
        <h2 className="mt-3 text-sm font-semibold text-darknavy">No user roles found</h2>
        <p className="mt-1 text-sm text-darknavy/55">Add a role template to manage branch user access.</p>
      </div>
    </div>
  );
}
