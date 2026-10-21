import type { ReactNode } from "react";
import { AppShell } from "@/app/src/platform/app-shell/ui/AppShell";

export default function BooksLayout({ children }: { children: ReactNode }) {
	return <AppShell className="books-ui">{children}</AppShell>;
}
