import type { Config } from "tailwindcss";

const config: Config = {
	content: [
		"./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
		"./src/components/**/*.{js,ts,jsx,tsx,mdx}",
		"./src/app/**/*.{js,ts,jsx,tsx,mdx}",
	],
	theme: {
		extend: {
			fontFamily: {
				body: ["var(--font-body)", "system-ui", "sans-serif"],
				display: ["var(--font-display)", "Georgia", "serif"],
			},
			animation: {
				"fade-in": "fadeIn 0.35s ease-out both",
				shimmer: "shimmer 2s linear infinite",
			},
		},
	},
	plugins: [],
};
export default config;
