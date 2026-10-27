import { TransactionNumberSetupHref } from "@gr8books/frontend/products/books/constants/system-administration/transaction-number-setup/TransactionNumberSetupConstants";
import type { TransactionNumberSetupRecord } from "@gr8books/frontend/products/books/types/system-administration/transaction-number-setup/TransactionNumberSetupTypes";
import {
	ModuleTableActionLink,
	ModuleTableActions,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

type TransactionNumberSetupRecordActionsProps = {
	setup: TransactionNumberSetupRecord;
};

export function TransactionNumberSetupRecordActions({
	setup,
}: TransactionNumberSetupRecordActionsProps) {
	return (
		<ModuleTableActions>
			<ModuleTableActionLink
				variant="view"
				href={`${TransactionNumberSetupHref}/view/${setup.id}`}
				label={`View ${setup.moduleName}`}
			/>
			<ModuleTableActionLink
				variant="edit"
				href={`${TransactionNumberSetupHref}/edit/${setup.id}`}
				label={`Edit ${setup.moduleName}`}
			/>
		</ModuleTableActions>
	);
}
