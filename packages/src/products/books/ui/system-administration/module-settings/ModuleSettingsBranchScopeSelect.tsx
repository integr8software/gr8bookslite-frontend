import type { ModuleSettingsBranchResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

const selectClassName =
  "w-full min-w-0 rounded-md border border-darknavy/25 bg-white px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none sm:w-48";

/** Company default or one branch override; shared by every module settings screen. */
export function ModuleSettingsBranchScopeSelect({
  branches,
  value,
  onChange,
}: {
  branches: ModuleSettingsBranchResponseDto[];
  value: number | null;
  onChange: (branchUnitId: number | null) => void;
}) {
  return (
    <label className="grid w-full min-w-0 gap-1 text-sm font-medium sm:w-auto sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-3">
      <span className="whitespace-nowrap">Branch Scope:</span>
      <select className={selectClassName} value={value ?? ""} onChange={(event) => onChange(event.target.value ? Number(event.target.value) : null)}>
        <option value="">Company default</option>
        {branches.map((branch) => (
          <option key={branch.id} value={branch.id}>
            {branch.name}
          </option>
        ))}
      </select>
    </label>
  );
}
