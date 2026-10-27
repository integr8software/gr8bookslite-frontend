import type { MetadataRoute } from "next";
import { getDefaultAppOrigin } from "@gr8books/frontend/shared/constants/app/AppUrl";

const PublicRoutes = [
	"",
	"/pricing",
	"/faq",
	"/contact-us",
	"/privacy-policy",
	"/terms-of-service",
	"/return-and-refund-policy",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
	const baseUrl = new URL(getDefaultAppOrigin());

	return PublicRoutes.map((route, index) => ({
		url: new URL(route || "/", baseUrl).toString(),
		changeFrequency: index === 0 ? "weekly" : "monthly",
		priority: index === 0 ? 1 : route === "/pricing" ? 0.8 : 0.6,
	}));
}
