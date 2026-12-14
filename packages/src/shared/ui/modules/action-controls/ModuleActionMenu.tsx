"use client";

import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
	type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { MoreHorizontal, type LucideIcon } from "lucide-react";
import {
	joinClasses,
	moduleAccentClassNames,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

type ModuleActionMenuTone = "default" | "danger" | "primary" | "warning";

type BaseModuleActionMenuItem = {
	icon: LucideIcon;
	label: string;
	tone?: ModuleActionMenuTone;
};

export type ModuleActionMenuItem =
	| (BaseModuleActionMenuItem & {
		href: string;
		onSelect?: () => void;
		type: "link";
	})
	| (BaseModuleActionMenuItem & {
		disabled?: boolean;
		onSelect: () => void;
		type: "button";
	});

type ModuleActionMenuProps = {
	items: ModuleActionMenuItem[];
	label: string;
	className?: string;
	icon?: LucideIcon;
	/** Controlled open state, so another element (e.g. a tracker step) can open the menu. */
	isOpen?: boolean;
	onOpenChange?: (isOpen: boolean) => void;
};

const ViewportPadding = 8;
const MenuGap = 6;

export function ModuleActionMenu({
	className,
	icon: TriggerIcon = MoreHorizontal,
	items,
	label,
	isOpen: controlledIsOpen,
	onOpenChange,
}: ModuleActionMenuProps) {
	const [uncontrolledIsOpen, setUncontrolledIsOpen] = useState(false);
	const isOpen = controlledIsOpen ?? uncontrolledIsOpen;
	const setIsOpen = useCallback(
		(next: boolean | ((current: boolean) => boolean)) => {
			const value = typeof next === "function" ? next(isOpen) : next;
			setUncontrolledIsOpen(value);
			onOpenChange?.(value);
		},
		[isOpen, onOpenChange],
	);
	const [menuStyle, setMenuStyle] = useState<CSSProperties>({});
	const triggerRef = useRef<HTMLButtonElement>(null);
	const menuRef = useRef<HTMLDivElement>(null);

	const updateMenuPosition = useCallback(() => {
		const trigger = triggerRef.current;
		const menu = menuRef.current;

		if (!trigger || !menu) {
			return;
		}

		const triggerRect = trigger.getBoundingClientRect();
		const menuWidth = menu.offsetWidth;
		const menuHeight = menu.offsetHeight;
		const viewportWidth = window.innerWidth;
		const viewportHeight = window.innerHeight;
		const left = Math.min(
			Math.max(ViewportPadding, triggerRect.right - menuWidth),
			viewportWidth - menuWidth - ViewportPadding,
		);
		const opensBelow =
			triggerRect.bottom + MenuGap + menuHeight <=
			viewportHeight - ViewportPadding;
		const top = opensBelow
			? triggerRect.bottom + MenuGap
			: Math.max(ViewportPadding, triggerRect.top - menuHeight - MenuGap);

		setMenuStyle({
			left,
			top,
		});
	}, []);

	useLayoutEffect(() => {
		if (!isOpen) {
			return;
		}

		updateMenuPosition();
	}, [isOpen, setIsOpen, updateMenuPosition]);

	useEffect(() => {
		if (!isOpen) {
			return;
		}

		function handlePointerDown(event: PointerEvent) {
			const target = event.target as Node;

			if (
				triggerRef.current?.contains(target) ||
				menuRef.current?.contains(target)
			) {
				return;
			}

			setIsOpen(false);
		}

		function handleKeyDown(event: KeyboardEvent) {
			if (event.key === "Escape") {
				setIsOpen(false);
			}
		}

		document.addEventListener("pointerdown", handlePointerDown);
		document.addEventListener("keydown", handleKeyDown);
		window.addEventListener("resize", updateMenuPosition);
		window.addEventListener("scroll", updateMenuPosition, true);

		return () => {
			document.removeEventListener("pointerdown", handlePointerDown);
			document.removeEventListener("keydown", handleKeyDown);
			window.removeEventListener("resize", updateMenuPosition);
			window.removeEventListener("scroll", updateMenuPosition, true);
		};
	}, [isOpen, setIsOpen, updateMenuPosition]);

	return (
		<div className={joinClasses("flex justify-end", className)}>
			<button
				ref={triggerRef}
				type="button"
				aria-expanded={isOpen}
				aria-haspopup="menu"
				aria-label={label}
				onClick={() => setIsOpen((current) => !current)}
				className={joinClasses(
					"inline-flex h-9 w-9 items-center justify-center rounded-md border border-darknavy/10 bg-white text-darknavy/70 transition hover:text-darknavy focus-visible:outline-none focus-visible:ring-2",
					moduleAccentClassNames.hoverSoftBackground,
					moduleAccentClassNames.focusRing,
				)}
			>
				<TriggerIcon className="h-4 w-4" aria-hidden="true" />
			</button>
			{isOpen && typeof document !== "undefined"
				? createPortal(
						<div
							ref={menuRef}
							role="menu"
							style={menuStyle}
							className="fixed z-[80] grid max-h-[min(70vh,36rem)] w-max max-w-[calc(100vw-16px)] gap-1 overflow-y-auto rounded-lg border border-darknavy/10 bg-white p-1.5 text-left shadow-[0_18px_46px_rgba(33,39,56,0.18)]"
						>
							{items.map((item) => (
								<ModuleActionMenuItemView
									key={item.label}
									item={item}
									onClose={() => setIsOpen(false)}
								/>
							))}
						</div>,
						document.body,
					)
				: null}
		</div>
	);
}

function ModuleActionMenuItemView({
	item,
	onClose,
}: {
	item: ModuleActionMenuItem;
	onClose: () => void;
}) {
	const Icon = item.icon;
	const itemClassName = joinClasses(
		"flex min-h-10 w-full items-center gap-3 rounded-md px-3 text-left text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2",
		moduleAccentClassNames.focusRing,
		item.tone === "danger" &&
			"text-coralpink hover:bg-coralpink/10",
		item.tone === "warning" &&
			"text-amber-700 hover:bg-amber-50",
		item.tone === "primary" &&
			// Theme tokens only: a fixed light fill turned unreadable in dark mode and looked permanently selected.
			"text-darknavy hover:bg-skyblue/10",
		(!item.tone || item.tone === "default") &&
			joinClasses(
				"text-darknavy/72 hover:text-darknavy",
				moduleAccentClassNames.hoverSoftBackground,
			),
		item.type === "button" &&
		item.disabled &&
		"cursor-not-allowed opacity-45 hover:bg-transparent",
	);
	const iconClassName = joinClasses(
		"h-4 w-4 shrink-0",
		item.tone === "danger"
			? "text-coralpink"
			: item.tone === "warning"
				? "text-amber-700"
				: "text-darknavy/50",
	);

	if (item.type === "link") {
		return (
			<Link
				href={item.href}
				role="menuitem"
				className={itemClassName}
				onClick={() => {
					onClose();
					item.onSelect?.();
				}}
			>
				<Icon className={iconClassName} aria-hidden="true" />
				{item.label}
			</Link>
		);
	}

	return (
		<button
			type="button"
			role="menuitem"
			disabled={item.disabled}
			onClick={() => {
				onClose();
				item.onSelect();
			}}
			className={itemClassName}
		>
			<Icon className={iconClassName} aria-hidden="true" />
			{item.label}
		</button>
	);
}
