import type { Metadata } from "next";
import { DM_Sans, Instrument_Serif } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
	subsets: ["latin"],
	variable: "--font-body",
	weight: ["400", "500", "600", "700"],
});

const instrumentSerif = Instrument_Serif({
	subsets: ["latin"],
	variable: "--font-display",
	weight: "400",
	style: ["normal", "italic"],
});

export const metadata: Metadata = {
	title: "Summer 2026 Internships",
	description:
		"Filterable table of Summer 2026 tech internships from SimplifyJobs",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en">
			<body
				className={`${dmSans.variable} ${instrumentSerif.variable} font-body antialiased`}
			>
				{children}
			</body>
		</html>
	);
}
