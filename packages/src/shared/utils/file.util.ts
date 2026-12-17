import { ExcelWorkbookFileExtensions } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";

export function formatFileSize(bytes: number) {
	if (bytes < 1024) {
		return `${bytes} B`;
	}

	const kilobytes = bytes / 1024;
	if (kilobytes < 1024) {
		return `${kilobytes.toFixed(kilobytes >= 10 ? 0 : 1)} KB`;
	}

	const megabytes = kilobytes / 1024;
	return `${megabytes.toFixed(megabytes >= 10 ? 0 : 1)} MB`;
}

export function dataUrlToBlob(dataUrl: string): Blob {
	const separatorIndex = dataUrl.indexOf(",");
	const header = dataUrl.slice(0, separatorIndex);
	if (separatorIndex < 0 || !/^data:[^,]*;base64$/i.test(header)) {
		throw new Error("Unsupported file data URL.");
	}

	const mimeType = /^data:([^;,]*)/i.exec(header)?.[1] || "application/octet-stream";
	const binary = atob(dataUrl.slice(separatorIndex + 1));
	const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
	return new Blob([bytes], { type: mimeType });
}

export const isExcelWorkbookFileName = (fileName: string) =>
	ExcelWorkbookFileExtensions.some((extension) => fileName.toLowerCase().endsWith(extension));
