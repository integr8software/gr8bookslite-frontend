"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Download, Eye, FileText, Paperclip, Upload, X } from "lucide-react";
import type { ModuleFileAttachment } from "@gr8books/frontend/shared/types/module/ModuleFileAttachmentTypes";
import { AttachmentPreviewDialog } from "@gr8books/frontend/shared/ui/modules/attachments/AttachmentPreviewDialog";

type ModuleFileAttachmentFieldsProps = {
	attachments: ModuleFileAttachment[];
	inputId: string;
	inputName: string;
	isReadonly: boolean;
	title?: string;
	description?: string;
	onAttachmentsChange: (attachments: ModuleFileAttachment[]) => void;
};

export function ModuleFileAttachmentFields({
	attachments,
	description = "Choose one or more supporting documents.",
	inputId,
	inputName,
	isReadonly,
	title = "Attach files",
	onAttachmentsChange,
}: ModuleFileAttachmentFieldsProps) {
	const fileInputRef = useRef<HTMLInputElement>(null);
	const [selectedPreviewAttachment, setSelectedPreviewAttachment] = useState<ModuleFileAttachment | null>(null);

	const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
		const input = event.currentTarget;
		const files = Array.from(input.files ?? []);

		if (files.length === 0) {
			return;
		}

		const nextAttachments = await Promise.all(
			files.map(async (file) => ({
				id: `${file.name}-${file.lastModified}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
				name: file.name,
				size: file.size,
				type: file.type,
				lastModified: file.lastModified,
				dataUrl: await readFileAsDataUrl(file),
			})),
		);

		onAttachmentsChange([...attachments, ...nextAttachments]);
		input.value = "";
	};

	const handleRemoveAttachment = (attachmentId: string) => {
		if (selectedPreviewAttachment?.id === attachmentId) setSelectedPreviewAttachment(null);
		onAttachmentsChange(
			attachments.filter((attachment) => attachment.id !== attachmentId),
		);
	};

	return (
		<div className="space-y-4">
			<button
				type="button"
				onClick={() => fileInputRef.current?.click()}
				disabled={isReadonly}
				className={[
					"flex min-h-28 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-darknavy/20 bg-offwhite/35 p-5 text-center transition font-sans text-darknavy",
					isReadonly
						? "cursor-not-allowed opacity-60"
						: "hover:border-primary hover:bg-primary/5",
				].join(" ")}
			>
				<span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
					<Upload className="h-5 w-5" />
				</span>
				<span className="text-sm font-semibold text-darknavy">{title}</span>
				<span className="text-xs text-darknavy/55">{description}</span>
			</button>
			<input
				ref={fileInputRef}
				id={inputId}
				name={inputName}
				type="file"
				multiple
				disabled={isReadonly}
				className="sr-only"
				onChange={handleFileChange}
			/>

			<div className="rounded-lg border border-darknavy/10">
				<div className="flex items-center gap-2 border-b border-darknavy/10 px-4 py-3 text-sm font-semibold text-darknavy">
					<Paperclip className="h-4 w-4 text-primary" />
					Attachments
					<span className="rounded-full border border-darknavy/10 px-2 py-0.5 text-xs font-medium text-darknavy/60">
						{attachments.length}
					</span>
				</div>

				{attachments.length > 0 ? (
					<ul className="divide-y divide-darknavy/10">
						{attachments.map((attachment) => (
							<li
								key={attachment.id}
								className="flex items-center justify-between gap-3 px-4 py-3"
							>
								<div className="flex min-w-0 items-center gap-3">
									<span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-offwhite text-darknavy/70">
										<FileText className="h-4 w-4" />
									</span>
									<div className="min-w-0">
										<button
											type="button"
											onClick={() => setSelectedPreviewAttachment(attachment)}
											className="inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-sm text-left text-sm font-semibold text-skyblue hover:text-darknavy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-skyblue"
											aria-label={`Preview ${attachment.name}`}
											title="Click to preview"
										>
											<span className="truncate underline decoration-skyblue/60 underline-offset-2">{attachment.name}</span>
											<Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
										</button>
										<p className="text-xs text-darknavy/55">
											{formatAttachmentSize(attachment.size)}
											{attachment.type ? ` - ${attachment.type}` : ""}
										</p>
									</div>
								</div>

								<div className="flex shrink-0 items-center gap-2">
									{attachment.dataUrl ? (
										<a
											href={attachment.dataUrl}
											download={attachment.name}
											className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-darknavy/10 text-darknavy/70 transition hover:bg-offwhite"
											aria-label={`Download ${attachment.name}`}
										>
											<Download className="h-4 w-4" />
										</a>
									) : null}

									{!isReadonly ? (
										<button
											type="button"
											className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-red-200 text-red-600 transition hover:bg-red-50"
											onClick={() => handleRemoveAttachment(attachment.id)}
											aria-label={`Remove ${attachment.name}`}
										>
											<X className="h-4 w-4" />
										</button>
									) : null}
								</div>
							</li>
						))}
					</ul>
				) : (
					<p className="px-4 py-5 text-sm text-darknavy/55">
						No files attached yet.
					</p>
				)}
			</div>
			<AttachmentPreviewDialog
				attachment={selectedPreviewAttachment}
				onClose={() => setSelectedPreviewAttachment(null)}
			/>
		</div>
	);
}

function formatAttachmentSize(size: number) {
	if (size < 1024) {
		return `${size} B`;
	}

	if (size < 1024 * 1024) {
		return `${(size / 1024).toFixed(1)} KB`;
	}

	return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function readFileAsDataUrl(file: File) {
	return new Promise<string>((resolve, reject) => {
		const reader = new FileReader();

		reader.onload = () => resolve(String(reader.result ?? ""));
		reader.onerror = () => reject(reader.error);
		reader.readAsDataURL(file);
	});
}
