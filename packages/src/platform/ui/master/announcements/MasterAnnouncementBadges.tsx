import { MasterAnnouncementSeverityLabels, MasterAnnouncementStateLabels } from "@gr8books/frontend/platform/constants/master/announcements/MasterAnnouncementConstants";
import type {
	MasterAnnouncementSeverity,
	MasterAnnouncementState,
} from "@gr8books/frontend/platform/types/master/announcements/MasterAnnouncementTypes";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

const BadgeClassName = "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-bold whitespace-nowrap";

const SeverityClassNames: Record<MasterAnnouncementSeverity, string> = {
	INFO: "border-skyblue/30 bg-skyblue/10 text-darknavy",
	WARNING: "border-amber-500/30 bg-amber-500/10 text-amber-800",
	CRITICAL: "border-coralpink/25 bg-coralpink/10 text-coralpink",
};

const StateClassNames: Record<MasterAnnouncementState, string> = {
	LIVE: "border-emerald-200/60 bg-emerald-50 text-emerald-700",
	SCHEDULED: "border-skyblue/30 bg-skyblue/10 text-darknavy",
	DRAFT: "border-darknavy/15 bg-darknavy/5 text-darknavy/70",
	EXPIRED: "border-amber-500/30 bg-amber-500/10 text-amber-800",
	ARCHIVED: "border-darknavy/15 bg-darknavy/10 text-darknavy/50",
};

export function MasterAnnouncementSeverityBadge({ severity }: { severity: MasterAnnouncementSeverity }) {
	return <span className={joinClasses(BadgeClassName, SeverityClassNames[severity])}>{MasterAnnouncementSeverityLabels[severity]}</span>;
}

export function MasterAnnouncementStateBadge({ state }: { state: MasterAnnouncementState }) {
	return <span className={joinClasses(BadgeClassName, StateClassNames[state])}>{MasterAnnouncementStateLabels[state]}</span>;
}
