import type { ModuleChartAccount } from "@gr8books/frontend/shared/data/accounts/ModuleChartAccountsData";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

export function createAccountOptions(accounts: ModuleChartAccount[], showAccountTypeFallback: boolean): AppAdvancedDropdownOption[] {
	return accounts
		.filter(isAccountSelectable)
		.map((account) => {
			const description =
				account.description.trim().toLowerCase() ===
				account.accountName.trim().toLowerCase()
					? ""
					: account.description || (showAccountTypeFallback ? account.accountType : "");

			return {
				description,
				label: account.accountNumber,
				name: account.accountName,
				value: account.id,
			};
		});
}

export function flattenAccounts(accounts: ModuleChartAccount[]): ModuleChartAccount[] {
	return accounts.flatMap((account) => [
		account,
		...(account.children ? flattenAccounts(account.children) : []),
	]);
}

function isAccountSelectable(account: ModuleChartAccount) {
	const status = account.status?.trim().toLowerCase();
	const isActive = !status || status === "active";
	return (
		isActive &&
		!account.children?.length &&
		account.accountCategory !== "Header"
	);
}
