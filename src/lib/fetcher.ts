import { unstable_cache } from "next/cache";
import { parseReadme } from "./parser";
import type { Internship } from "./types";

const GITHUB_RAW_URL =
	"https://raw.githubusercontent.com/SimplifyJobs/Summer2026-Internships/dev/README.md";

const REVALIDATE_SECONDS = 4 * 60 * 60; // 4 hours

async function fetchAndParseRaw(): Promise<{
	jobs: Internship[];
	updatedAt: string;
}> {
	const res = await fetch(GITHUB_RAW_URL, {
		headers: { "User-Agent": "Summer2026-Internships-App" },
		next: { revalidate: REVALIDATE_SECONDS },
	});
	if (!res.ok) {
		throw new Error(`Failed to fetch: ${res.status} ${res.statusText}`);
	}
	const content = await res.text();
	const jobs = parseReadme(content);
	return { jobs, updatedAt: new Date().toISOString() };
}

/**
 * Fetches and parses internships from GitHub. Cached at the edge for 12 hours.
 * On Vercel, a page refresh serves cached data; after 12h the next request triggers revalidation.
 */
export async function getCachedJobs(): Promise<{
	jobs: Internship[];
	updatedAt: string;
}> {
	return unstable_cache(fetchAndParseRaw, ["internships"], {
		revalidate: REVALIDATE_SECONDS,
	})();
}
