import { AppSkeleton } from "@gr8books/frontend/shared/ui/feedback/AppSkeleton";
import { GradientBlurBackground } from "@gr8books/frontend/shared/ui/backgrounds/GradientBlurBackground";
import type { SwitcherVariant } from "@gr8books/frontend/platform/types/app-shell/MainTopbarTypes";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";

type TopbarWorkspaceSkeletonProps = {
  variant?: SwitcherVariant;
};

export function TopbarWorkspaceSkeleton({
  variant = "desktop",
}: TopbarWorkspaceSkeletonProps) {
  return (
    <div
      className={joinClasses(
        "relative h-10 overflow-hidden border border-darknavy/10 bg-white px-3 shadow-sm",
        variant === "desktop"
          ? "min-w-36 max-w-52 flex-1 basis-0 rounded-md lg:max-w-56 xl:max-w-60"
          : "w-full rounded-full",
      )}
    >
      <GradientBlurBackground
        fixed={false}
        height="h-full"
        className="opacity-50"
      />
      <div className="relative flex h-full items-center gap-2">
        <AppSkeleton className="h-4 w-4 shrink-0 rounded-sm" />
        <AppSkeleton className="h-4 w-32 rounded-md" />
      </div>
    </div>
  );
}

export function TopbarProfileSkeleton() {
  return (
    <div className="relative flex h-10 min-w-10 items-center gap-2 overflow-hidden rounded-full border border-darknavy/20 bg-white p-0.5 shadow-sm md:rounded-md xl:pr-2">
      <GradientBlurBackground
        fixed={false}
        height="h-full"
        className="opacity-50"
      />
      <AppSkeleton className="relative h-8 w-8 shrink-0 rounded-full md:rounded-md" />
      <div className="relative hidden min-w-0 max-w-44 space-y-1.5 xl:block 2xl:max-w-56">
        <AppSkeleton className="h-3.5 w-24 rounded-md" />
        <AppSkeleton className="h-3 w-16 rounded-md" />
      </div>
    </div>
  );
}
