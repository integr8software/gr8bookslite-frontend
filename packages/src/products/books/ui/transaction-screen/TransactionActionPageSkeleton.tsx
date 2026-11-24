import { AppSkeleton, AppSkeletonCard } from "@gr8books/frontend/shared/ui/feedback/AppSkeleton";

/** Loading state for transaction action pages: title, process flow, then the form (same layout as the loaded page). */
export function TransactionActionPageSkeleton() {
  return (
    <section role="status" aria-label="Loading transaction" aria-busy="true" className="grid gap-5">
      <AppSkeletonCard className="grid gap-3 rounded-lg p-5">
        <AppSkeleton className="h-4 w-40" />
        <AppSkeleton className="h-7 w-80 max-w-full" />
        <AppSkeleton className="h-4 w-full max-w-2xl" />
      </AppSkeletonCard>
      <AppSkeletonCard className="rounded-lg p-2">
        <AppSkeleton className="h-12 w-full rounded-md" />
      </AppSkeletonCard>
      <AppSkeletonCard className="grid gap-4 rounded-lg p-5">
        <AppSkeleton className="h-10 w-full" />
        <AppSkeleton className="h-80 w-full rounded-lg" />
      </AppSkeletonCard>
    </section>
  );
}
