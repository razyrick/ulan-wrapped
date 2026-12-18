import type { ReactNode } from "react";
import "./globals.css";
import "./motion.css";

export const metadata = {
	title: "Ulan Wrapped · 2026",
	description: "Explore your year in rain and sun across the Philippines.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
	return (
		<html lang="en">
			<body>{children}</body>
		</html>
	);
}
