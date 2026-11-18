import type { CSSProperties } from "react";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";
import {
	AppAdvancedDropdownOptionViewGrid,
	AppAdvancedDropdownOptionViewList,
} from "@gr8books/frontend/shared/constants/advanced-dropdown/AppAdvancedDropdownConstants";
import type {
	AppAdvancedDropdownOptionView,
} from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

const DropdownMenuGap = 4;
const DropdownMenuMaxHeight = 320;
const DropdownMenuMinHeight = 96;
const DropdownPointerBoundaryPadding = 24;
const DropdownMenuViewportPadding = 8;
const DropdownMenuDefaultZIndex = 130;

export function getPortalStyle(
	root: HTMLDivElement | null,
	menuMinWidth = 0,
): CSSProperties | undefined {
	if (!root || typeof window === "undefined") {
		return undefined;
	}

	const rect = root.getBoundingClientRect();
	// The body portal must sit above the control's owning drawer or modal.
	let zIndex = DropdownMenuDefaultZIndex;
	for (let ancestor: HTMLElement | null = root; ancestor; ancestor = ancestor.parentElement) {
		const ancestorZIndex = Number.parseInt(window.getComputedStyle(ancestor).zIndex, 10);
		if (Number.isFinite(ancestorZIndex)) {
			zIndex = Math.max(zIndex, ancestorZIndex + 1);
		}
	}
	const viewportHeight = window.innerHeight;
	const viewportWidth = window.innerWidth;
	const availableWidth = Math.max(0, viewportWidth - DropdownMenuViewportPadding * 2);
	const width = Math.min(Math.max(rect.width, menuMinWidth), availableWidth);
	const maxLeft = Math.max(
		DropdownMenuViewportPadding,
		viewportWidth - DropdownMenuViewportPadding - width,
	);
	const left = Math.min(Math.max(rect.left, DropdownMenuViewportPadding), maxLeft);
	const spaceBelow = viewportHeight - rect.bottom - DropdownMenuGap - DropdownMenuViewportPadding;
	const spaceAbove = rect.top - DropdownMenuGap - DropdownMenuViewportPadding;
	const shouldOpenAbove = spaceBelow < DropdownMenuMaxHeight && spaceAbove > spaceBelow;
	const availableHeight = Math.max(0, shouldOpenAbove ? spaceAbove : spaceBelow);
	const maxHeight = Math.max(
		DropdownMenuMinHeight,
		Math.min(DropdownMenuMaxHeight, availableHeight),
	);

	if (shouldOpenAbove) {
		return {
			bottom: viewportHeight - rect.top + DropdownMenuGap,
			left,
			maxHeight,
			width,
			zIndex,
		};
	}

	return {
		left,
		maxHeight,
		top: rect.bottom + DropdownMenuGap,
		width,
		zIndex,
	};
}

export function isEventInsideDropdown(
	event: MouseEvent | PointerEvent,
	root: HTMLDivElement | null,
	menu: HTMLDivElement | null,
	includePointerBoundary = false,
) {
	const target = event.target as Node | null;

	if ((target && root?.contains(target)) || (target && menu?.contains(target))) {
		return true;
	}

	return (
		isPointInsideElement(event, root) ||
		isPointInsideElement(event, menu, includePointerBoundary ? DropdownPointerBoundaryPadding : 0)
	);
}

export function getOptionClassName({
	hasChildren,
	isActive,
	isDisabled,
	isSelected,
	level = 0,
	view,
}: {
	hasChildren?: boolean;
	isActive?: boolean;
	isDisabled?: boolean;
	isSelected: boolean;
	level?: number;
	view: AppAdvancedDropdownOptionView;
}) {
	if (view === AppAdvancedDropdownOptionViewGrid) {
		return joinClasses(
			"app-advanced-dropdown-option flex min-h-18 w-full items-start gap-2 rounded-md border p-1 text-left transition",
			isSelected
				? "border-skyblue/35 bg-skyblue/10 text-darknavy"
				: "border-darknavy/10 text-darknavy hover:border-skyblue/25 hover:bg-skyblue/10",
			isActive && !isDisabled && "ring-2 ring-inset ring-skyblue/25",
			isDisabled && "cursor-not-allowed opacity-45",
		);
	}

	return joinClasses(
			"app-advanced-dropdown-option flex min-h-8 w-full items-center gap-2 rounded-md border border-transparent py-0.5 pr-2 text-left transition",
		hasChildren && !isSelected && level === 0 && "bg-darknavy/[0.025]",
		isSelected && "text-darknavy",
		!isSelected && "text-darknavy hover:border-skyblue/15 hover:bg-skyblue/[0.06]",
		isActive && !isDisabled && "border-skyblue/25 bg-skyblue/[0.07]",
		isDisabled && "cursor-not-allowed opacity-45",
	);
}

export function getOptionIndentStyle(view: AppAdvancedDropdownOptionView, level: number) {
	return view === AppAdvancedDropdownOptionViewList
		? { paddingLeft: `${0.75 + level * 0.9}rem` }
		: undefined;
}

function isPointInsideElement(
	event: MouseEvent | PointerEvent,
	element: HTMLElement | null,
	padding = 0,
) {
	if (!element) {
		return false;
	}

	const rect = element.getBoundingClientRect();

	return (
		event.clientX >= rect.left - padding &&
		event.clientX <= rect.right + padding &&
		event.clientY >= rect.top - padding &&
		event.clientY <= rect.bottom + padding
	);
}
