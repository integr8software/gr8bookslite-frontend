import type { MainNotificationTab } from "@gr8books/frontend/platform/types/app-shell/MainLayoutTypes";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";

type NotificationTabsProps = {
	activeTab: MainNotificationTab;
	onTabChange: (tab: MainNotificationTab) => void;
};

export function NotificationTabs({
	activeTab,
	onTabChange,
}: NotificationTabsProps) {
	return (
		<div className="grid grid-cols-3 gap-1 border-b border-darknavy/10 bg-darknavy/5 px-2 py-1.5">
			<TabButton
				isActive={activeTab === "all"}
				label="All"
				onClick={() => onTabChange("all")}
			/>
			<TabButton
				isActive={activeTab === "unread"}
				label="Unread"
				onClick={() => onTabChange("unread")}
			/>
			<TabButton
				isActive={activeTab === "read"}
				label="Read"
				onClick={() => onTabChange("read")}
			/>
		</div>
	);
}

type TabButtonProps = {
	isActive: boolean;
	label: string;
	onClick: () => void;
};

function TabButton({ isActive, label, onClick }: TabButtonProps) {
	return (
		<button
			type="button"
			onClick={onClick}
			aria-pressed={isActive}
			className={joinClasses(
				"min-h-9 rounded px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35",
				isActive
					? "theme-accent-contrast-text bg-skyblue !text-[var(--skyblue-contrast)] shadow-sm shadow-skyblue/20"
					: "text-darknavy/55 hover:bg-white/75 hover:text-darknavy",
			)}
		>
			{label}
		</button>
	);
}
