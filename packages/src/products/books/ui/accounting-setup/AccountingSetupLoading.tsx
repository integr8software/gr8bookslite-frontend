/** One placeholder while Books checks accounting setup, so no other page or blank screen shows before the wizard opens. */
export function AccountingSetupLoading() {
  return (
    <div role="status" aria-live="polite" className="grid gap-3 p-6 text-black/60">
      <span className="h-8 w-64 animate-pulse bg-black/5" />
      <span className="h-4 w-96 max-w-full animate-pulse bg-black/5" />
      <span className="sr-only">Loading accounting setup...</span>
    </div>
  );
}
