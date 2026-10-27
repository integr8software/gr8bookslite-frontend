import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";
import type { SwitcherVariant } from "@gr8books/frontend/platform/types/app-shell/MainTopbarTypes";

export function getSwitcherMenuClassName(
  variant: SwitcherVariant,
  mobileTopClass = "top-[7.75rem]",
) {
  const baseClassName =
    "z-50 max-h-[min(24rem,calc(100vh-8rem))] overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-[0_24px_70px_rgba(33,39,56,0.18)]";

  return joinClasses(
    baseClassName,
    variant === "mobile"
      ? joinClasses("fixed left-3 right-3", mobileTopClass)
      : "absolute left-0 top-12 w-[min(20rem,calc(100vw-1.5rem))]",
  );
}

export function isLargeNotificationPanel() {
  return typeof window !== "undefined" && window.innerWidth >= 1280;
}
