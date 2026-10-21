import type { ReactNode } from "react";
import { AppShell } from "@gr8books/platform/ui/app-shell/AppShell";

export default function BooksLayout({ children }: { children: ReactNode }) {
	return <AppShell className="books-ui">{children}</AppShell>;
}
