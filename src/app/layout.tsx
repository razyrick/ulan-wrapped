import type { ReactNode } from "react";
import type { Metadata } from "next";
import "./globals.css";
import "./motion.css";

const title = "Ulan Wrapped · 2026";
const description = "Explore your year in rain and sun across the Philippines.";
const image = {
	url: "/ulan-wrapped-2026.png",
	width: 1200,
	height: 630,
	alt: "Ulan Wrapped 2026 — Your year in rain and sun over a Philippine mountain lake.",
};

export const metadata: Metadata = {
	metadataBase: new URL("https://ulan-wrapped.jcharlie.dev"),
	title,
	description,
	openGraph: { type: "website", siteName: "Ulan Wrapped", title, description, images: [image] },
	twitter: { card: "summary_large_image", title, description, images: [image] },
};

export default function RootLayout({ children }: { children: ReactNode }) {
	return (
		<html lang="en">
			<body>{children}</body>
		</html>
	);
}
