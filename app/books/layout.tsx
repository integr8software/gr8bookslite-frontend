import type { ReactNode } from "react";
import { AppShell } from "@gr8books/frontend/platform/ui/app-shell/AppShell";
import { AccountingSetupGuard } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupGuard";

export default function BooksLayout({ children }: { children: ReactNode }) {
	return (
		<AppShell className="books-ui">
			<AccountingSetupGuard>{children}</AccountingSetupGuard>
		</AppShell>
	);
}
