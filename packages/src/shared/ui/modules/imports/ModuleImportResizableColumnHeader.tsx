"use client";

import { type CSSProperties, type ReactNode } from "react";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

const MinImportColumnWidth = 96;
const MaxImportColumnWidth = 640;

export function clampImportColumnWidth(width: number) {
	return Math.min(
		MaxImportColumnWidth,
		Math.max(MinImportColumnWidth, Math.round(width)),
	);
}

export function ModuleImportResizableColumnHeader({
	children,
	className,
	left,
	width,
	onResize,
	onPaste,
}: {
	children: ReactNode;
	className?: string;
	left?: number;
	width: number;
	onResize: (width: number) => void;
	onPaste?: (text: string) => void;
}) {
	const stickyStyle: CSSProperties = left === undefined ? {} : { left };

	return (
		<th
			tabIndex={onPaste ? 0 : undefined}
			aria-label={onPaste ? `${String(children)} column. Paste Excel cells here.` : undefined}
			title={onPaste ? `Focus and paste Excel cells into ${String(children)}` : undefined}
			onClick={onPaste ? (event) => event.currentTarget.focus() : undefined}
			onPaste={onPaste ? (event) => {
				const text = event.clipboardData.getData("text");
				if (text.trim()) {
					event.preventDefault();
					event.stopPropagation();
					onPaste(text);
				}
			} : undefined}
			className={joinClasses(
				"module-import-preview-header sticky top-0 z-30 h-12 px-2 py-2",
				onPaste && "cursor-text focus:outline focus:outline-2 focus:outline-skyblue",
				className,
			)}
			style={stickyStyle}
		>
			<div className="relative flex min-h-5 items-center pr-3">
				<span className="min-w-0 flex-1 truncate">{children}</span>
				<span
					role="separator"
					aria-orientation="vertical"
					aria-label={`Resize ${String(children)} column`}
					title={`Drag to resize ${String(children)}`}
					onPointerDown={(event) => {
						event.preventDefault();
						event.stopPropagation();

						const startX = event.clientX;
						const startWidth = width;

						function handlePointerMove(moveEvent: PointerEvent) {
							onResize(
								clampImportColumnWidth(
									startWidth + moveEvent.clientX - startX,
								),
							);
						}

						function handlePointerUp() {
							document.removeEventListener("pointermove", handlePointerMove);
							document.removeEventListener("pointerup", handlePointerUp);
						}

						document.addEventListener("pointermove", handlePointerMove);
						document.addEventListener("pointerup", handlePointerUp);
					}}
					className="absolute -right-2 inset-y-[-0.5rem] z-50 w-3 cursor-col-resize touch-none border-r border-transparent transition"
				/>
			</div>
		</th>
	);
}
