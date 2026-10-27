import type { LucideIcon } from "lucide-react";
import type { UserRoleRecord } from "@gr8books/frontend/products/books/data/system-administration/user-management/user-role/UserRoleData";
import { UserRoleRecordActions } from "@gr8books/frontend/products/books/ui/system-administration/user-management/user-role/UserRoleRecordActions";

export function UserRoleList({
	baseHref,
	icon: Icon,
	items,
	onStatusChange,
}: {
	baseHref: string;
	icon: LucideIcon;
	items: UserRoleRecord[];
	onStatusChange: (role: UserRoleRecord) => void;
}) {
	return (
		<div className="grid gap-3" data-spotlight-id="user-role-list">
			{items.map((item) => (
				<article
					key={item.id}
					className="grid gap-3 rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm sm:p-5 lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:items-center"
				>
					<div className="flex min-w-0 items-start gap-3">
						<span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-skyblue/15 text-darknavy">
							<Icon className="h-5 w-5" aria-hidden="true" />
						</span>
						<div>
							<h3 className="text-sm font-semibold text-darknavy">
								{item.name}
							</h3>
							<p className="mt-1 text-xs text-darknavy/55">
								{item.description || "No description set"}
							</p>
						</div>
					</div>
					<p className="text-sm text-darknavy/65 lg:text-right">
						{item.accessRoles.length} access roles
					</p>
					<div
						data-spotlight-id="user-role-actions"
						className="lg:justify-self-end"
					>
						<UserRoleRecordActions
							baseHref={baseHref}
							id={item.id}
							name={item.name}
							status={item.status}
							onStatusChange={() => onStatusChange(item)}
						/>
					</div>
				</article>
			))}
		</div>
	);
}
