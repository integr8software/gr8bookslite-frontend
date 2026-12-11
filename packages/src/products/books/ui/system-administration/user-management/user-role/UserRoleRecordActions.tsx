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
	onStatusChange,
}: {
	baseHref: string;
	id: string;
	name: string;
	status: UserStatus;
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
				label={`${nextStatus === "Inactive" ? "Deactivate" : "Activate"} ${name}`}
			/>
		</ModuleTableActions>
	);
}
