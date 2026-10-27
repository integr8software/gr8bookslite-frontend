import type { ReactNode } from "react";
import { AppShell } from "@gr8books/frontend/platform/ui/app-shell/AppShell";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
