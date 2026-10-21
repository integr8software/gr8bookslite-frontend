import type { ReactNode } from "react";
import { AppShell } from "@gr8books/platform/ui/app-shell/AppShell";

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
	return <AppShell>{children}</AppShell>;
}
