export interface Internship {
	company: string;
	companyUrl: string;
	role: string;
	location: string;
	applyUrl: string;
	category: string;
	isFaang: boolean;
	requiresDegree: boolean;
	noSponsorship: boolean;
	requiresCitizenship: boolean;
	daysOld: number; // For sorting (converted to days)
	ageDisplay?: string; // Raw from source: "0d", "3d", "1mo", etc. (optional for cached data)
}
