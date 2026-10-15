import type { ReactNode } from "react";
import { AppShell } from "@/app/src/platform/app-shell/ui/AppShell";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
