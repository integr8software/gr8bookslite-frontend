import { SuperAdminDeactivatedMessage } from "@gr8books/frontend/products/books/constants/user-management/UserManagementConstants";
import {
	getNextUserStatus,
	type UserStatus,
} from "@gr8books/frontend/products/books/data/system-administration/user-management/UserManagementData";
import {
	ModuleTableActionButton,
	ModuleTableActionLink,
	ModuleTableActions,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

export function UserRoleRecordActions({
	baseHref,
	id,
	name,
	status,
	isActivationLocked = false,
	onStatusChange,
}: {
	baseHref: string;
	id: string;
	name: string;
	status: UserStatus;
	isActivationLocked?: boolean;
	onStatusChange: () => void;
}) {
	const nextStatus = getNextUserStatus(status);

	return (
		<ModuleTableActions className="justify-center">
			<ModuleTableActionLink
				variant="view"
				href={`${baseHref}/view/${id}`}
				label={`View ${name}`}
			/>
			<ModuleTableActionLink
				variant="edit"
				href={`${baseHref}/edit/${id}`}
				label={`Edit ${name}`}
			/>
			<ModuleTableActionButton
				variant={nextStatus === "Inactive" ? "inactive" : "active"}
				onClick={onStatusChange}
				disabled={isActivationLocked && nextStatus === "Active"}
				title={isActivationLocked && nextStatus === "Active" ? SuperAdminDeactivatedMessage : undefined}
				className="disabled:cursor-not-allowed disabled:opacity-40"
				label={`${nextStatus === "Inactive" ? "Deactivate" : "Activate"} ${name}`}
			/>
		</ModuleTableActions>
	);
}
