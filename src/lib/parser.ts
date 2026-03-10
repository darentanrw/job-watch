import type { Internship } from "./types";

const CATEGORY_HEADERS: Record<string, string> = {
	"💻 Software Engineering Internship Roles": "Software Engineering",
	"📱 Product Management Internship Roles": "Product Management",
	"🤖 Data Science, AI & Machine Learning Internship Roles":
		"Data Science, AI & Machine Learning",
	"📈 Quantitative Finance Internship Roles": "Quantitative Finance",
	"🔧 Hardware Engineering Internship Roles": "Hardware Engineering",
};

function stripHtml(html: string): string {
	return html
		.replace(/<br\s*\/?>/gi, " ")
		.replace(/<[^>]+>/g, "")
		.replace(/&nbsp;/g, " ")
		.replace(/&amp;/g, "&")
		.replace(/&lt;/g, "<")
		.replace(/&gt;/g, ">")
		.replace(/\s+/g, " ")
		.trim();
}

function extractFirstApplyUrl(applicationCell: string): string {
	// Match first <a href="..."> that is NOT simplify.jobs
	const linkRegex = /<a\s+href="([^"]+)"[^>]*>/gi;
	let match: RegExpExecArray | null;
	while ((match = linkRegex.exec(applicationCell)) !== null) {
		const href = match[1];
		if (!href.includes("simplify.jobs")) {
			return href;
		}
	}
	return "";
}

function parseAge(ageStr: string): { days: number; display: string } {
	const s = ageStr.trim();
	const dMatch = s.match(/^(\d+)d$/i);
	const wMatch = s.match(/^(\d+)w$/i);
	const moMatch = s.match(/^(\d+)mo$/i);
	if (dMatch) {
		const n = parseInt(dMatch[1], 10);
		return { days: n, display: `${n}d` };
	}
	if (wMatch) {
		const n = parseInt(wMatch[1], 10);
		return { days: n * 7, display: `${n}w` };
	}
	if (moMatch) {
		const n = parseInt(moMatch[1], 10);
		return { days: n * 30, display: `${n}mo` };
	}
	return { days: 999, display: s || "—" };
}

function extractCompanyAndUrl(companyCell: string): { company: string; companyUrl: string } {
	const linkMatch = companyCell.match(
		/<a\s+href="([^"]+)"[^>]*>([^<]*)<\/a>/i
	);
	if (linkMatch) {
		return { company: stripHtml(linkMatch[2]), companyUrl: linkMatch[1] };
	}
	return { company: "", companyUrl: "" };
}

function parseFlags(text: string): {
	isFaang: boolean;
	requiresDegree: boolean;
	noSponsorship: boolean;
	requiresCitizenship: boolean;
} {
	return {
		isFaang: text.includes("🔥"),
		requiresDegree: text.includes("🎓"),
		noSponsorship: text.includes("🛂"),
		requiresCitizenship: text.includes("🇺🇸"),
	};
}

function removeFlagEmojis(text: string): string {
	return text
		.replace(/🔥/g, "")
		.replace(/🎓/g, "")
		.replace(/🛂/g, "")
		.replace(/🇺🇸/g, "")
		.replace(/🔒/g, "")
		.trim();
}

/**
 * Parse the README content (HTML tables) into Internship[].
 * Handles ↳ rows (inherit company from previous), link extraction, emoji flags.
 */
export function parseReadme(content: string): Internship[] {
	const jobs: Internship[] = [];
	let lastCompany = "";
	let lastCompanyUrl = "";

	// Split by ## headers to get sections
	const sectionRegex =
		/##\s+(💻 Software Engineering|📱 Product Management|🤖 Data Science, AI & Machine Learning|📈 Quantitative Finance|🔧 Hardware Engineering) Internship Roles[\s\S]*?(?=##\s+(?:💻|📱|🤖|📈|🔧)|$)/gi;

	let sectionMatch: RegExpExecArray | null;
	while ((sectionMatch = sectionRegex.exec(content)) !== null) {
		const header = sectionMatch[1];
		const fullKey = header + " Internship Roles";
		const category = CATEGORY_HEADERS[fullKey] ?? header;
		const sectionContent = sectionMatch[0];

		// Find <tbody> and extract <tr> rows
		const tbodyMatch = sectionContent.match(/<tbody>([\s\S]*?)<\/tbody>/i);
		if (!tbodyMatch) continue;

		const rows = tbodyMatch[1].match(/<tr>([\s\S]*?)<\/tr>/gi) ?? [];
		for (const row of rows) {
			const cells = row.match(/<td[^>]*>([\s\S]*?)<\/td>/gi);
			if (!cells || cells.length < 5) continue;

			const getCellContent = (i: number) =>
				stripHtml(cells[i].replace(/<td[^>]*>|<\/td>/gi, ""));

			const companyCell = cells[0].replace(/<td[^>]*>|<\/td>/gi, "");
			const rawCompany = stripHtml(companyCell);

			if (rawCompany.trim() === "↳") {
				// Inherit from previous row
			} else {
				const { company, companyUrl } = extractCompanyAndUrl(companyCell);
				lastCompany = company;
				lastCompanyUrl = companyUrl;
			}

			const roleRaw = getCellContent(1);
			const locationRaw = getCellContent(2);
			const applicationCell = cells[3];
			const ageStr = getCellContent(4);

			const applyUrl = extractFirstApplyUrl(applicationCell);
			if (!applyUrl) continue; // Skip rows without apply link

			const role = removeFlagEmojis(roleRaw);
			const location = removeFlagEmojis(locationRaw);
			const combinedText = roleRaw + " " + locationRaw;
			const flags = parseFlags(combinedText);

			const { days, display } = parseAge(ageStr);
			jobs.push({
				company: lastCompany,
				companyUrl: lastCompanyUrl,
				role,
				location,
				applyUrl,
				category,
				isFaang: flags.isFaang,
				requiresDegree: flags.requiresDegree,
				noSponsorship: flags.noSponsorship,
				requiresCitizenship: flags.requiresCitizenship,
				daysOld: days,
				ageDisplay: display,
			});
		}
	}

	return jobs;
}
