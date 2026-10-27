import type { MetadataRoute } from "next";
import { getDefaultAppOrigin } from "@gr8books/frontend/shared/constants/app/AppUrl";

export default function robots(): MetadataRoute.Robots {
	return {
		rules: {
			userAgent: "*",
			allow: "/",
			disallow: [
				"/api/",
				"/account/",
				"/master/",
				"/workspace/",
				"/settings/",
			],
		},
		sitemap: new URL(
			"/sitemap.xml",
			getDefaultAppOrigin(),
		).toString(),
	};
}
