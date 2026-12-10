import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
	return {
		name: "Yudee's Atelier",
		short_name: "Yudee's",
		description: "Clothing cut to order and finished by hand.",
		start_url: "/",
		display: "standalone",
		background_color: "#f5f3ef",
		theme_color: "#0b0b0b",
		icons: [
			{ src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
			{ src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
		],
	}
}
