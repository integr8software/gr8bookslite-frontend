export async function fetchImageAsDataUrl(imageUrl: string): Promise<string | undefined> {
	try {
		if (imageUrl.startsWith("data:image/")) return imageUrl;
		const response = await fetch(imageUrl, { credentials: "include" });
		if (!response.ok) return undefined;

		const image = await response.blob();
		const imageType = await getImageMimeType(image);
		if (!imageType) return undefined;

		return await new Promise((resolve) => {
			const reader = new FileReader();
			reader.onload = () => {
				if (typeof reader.result !== "string") return resolve(undefined);
				resolve(reader.result.replace(/^data:[^;,]*/, `data:${imageType}`));
			};
			reader.onerror = () => resolve(undefined);
			reader.readAsDataURL(image);
		});
	} catch {
		return undefined;
	}
}

export async function getImageMimeType(image: Blob) {
	if (image.type.startsWith("image/")) return image.type;

	const bytes = new Uint8Array(await image.slice(0, 16).arrayBuffer());
	if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
	if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
	if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) return "image/gif";
	if (
		bytes[0] === 0x52 &&
		bytes[1] === 0x49 &&
		bytes[2] === 0x46 &&
		bytes[3] === 0x46 &&
		bytes[8] === 0x57 &&
		bytes[9] === 0x45 &&
		bytes[10] === 0x42 &&
		bytes[11] === 0x50
	) {
		return "image/webp";
	}

	return undefined;
}
