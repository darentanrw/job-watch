"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useCallback, useMemo, useState, useRef, useEffect } from "react";
import type { Internship } from "@/lib/types";

const CATEGORIES = [
	"Software Engineering",
	"Product Management",
	"Data Science, AI & Machine Learning",
	"Quantitative Finance",
	"Hardware Engineering",
] as const;

const CATEGORY_SHORT: Record<string, string> = {
	"Software Engineering": "SWE",
	"Product Management": "PM",
	"Data Science, AI & Machine Learning": "DS/AI/ML",
	"Quantitative Finance": "Quant",
	"Hardware Engineering": "HW",
};

type SortKey = "company" | "role" | "location" | "category" | "daysOld";
const PAGE_SIZE = 100;

function AgeBadge({ days, display }: { days: number; display: string }) {
	let bg: string, fg: string;
	if (days <= 1) {
		bg = "var(--badge-new-bg)";
		fg = "var(--badge-new-text)";
	} else if (days <= 7) {
		bg = "var(--badge-week-bg)";
		fg = "var(--badge-week-text)";
	} else if (days <= 14) {
		bg = "var(--badge-two-week-bg)";
		fg = "var(--badge-two-week-text)";
	} else {
		bg = "var(--badge-old-bg)";
		fg = "var(--badge-old-text)";
	}
	return (
		<span
			className="inline-flex items-center px-2 py-0.5 rounded text-[13px] font-medium whitespace-nowrap"
			style={{ background: bg, color: fg }}
		>
			{days <= 1 ? "New" : display}
		</span>
	);
}

function SortArrow({ active, dir }: { active: boolean; dir: "asc" | "desc" }) {
	if (!active) return null;
	return <span className="ml-1 text-[10px]">{dir === "asc" ? "▲" : "▼"}</span>;
}

export function InternshipTable({ jobs }: { jobs: Internship[] }) {
	const router = useRouter();
	const searchParams = useSearchParams();
	const typeParam = searchParams.get("type") ?? "";
	const locationParam = searchParams.get("location") ?? "";
	const searchParam = searchParams.get("search") ?? "";
	const [sortKey, setSortKey] = useState<SortKey>("daysOld");
	const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
	const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
	const sentinelRef = useRef<HTMLDivElement>(null);

	const setParams = useCallback(
		(updates: Record<string, string>) => {
			const next = new URLSearchParams(searchParams);
			for (const [k, v] of Object.entries(updates)) {
				if (v) next.set(k, v);
				else next.delete(k);
			}
			router.push(`?${next.toString()}`);
		},
		[router, searchParams],
	);

	const filtered = useMemo(() => {
		return jobs.filter((j) => {
			if (typeParam && j.category !== typeParam) return false;
			if (locationParam && !j.location.toLowerCase().includes(locationParam.toLowerCase()))
				return false;
			const q = searchParam.toLowerCase();
			if (q && !j.company.toLowerCase().includes(q) && !j.role.toLowerCase().includes(q))
				return false;
			return true;
		});
	}, [jobs, typeParam, locationParam, searchParam]);

	const sorted = useMemo(() => {
		const arr = [...filtered];
		arr.sort((a, b) => {
			const aVal = a[sortKey];
			const bVal = b[sortKey];
			const cmp =
				typeof aVal === "number" && typeof bVal === "number"
					? aVal - bVal
					: String(aVal).localeCompare(String(bVal));
			return sortDir === "asc" ? cmp : -cmp;
		});
		return arr;
	}, [filtered, sortKey, sortDir]);

	const visible = useMemo(() => sorted.slice(0, visibleCount), [sorted, visibleCount]);

	useEffect(() => {
		setVisibleCount(PAGE_SIZE);
	}, [typeParam, locationParam, searchParam, sortKey, sortDir]);

	useEffect(() => {
		const el = sentinelRef.current;
		if (!el) return;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0].isIntersecting && visibleCount < sorted.length) {
					setVisibleCount((c) => Math.min(c + PAGE_SIZE, sorted.length));
				}
			},
			{ rootMargin: "400px" },
		);
		observer.observe(el);
		return () => observer.disconnect();
	}, [visibleCount, sorted.length]);

	const toggleSort = (key: SortKey) => {
		if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
		else {
			setSortKey(key);
			setSortDir("asc");
		}
	};

	const activeFilters = [
		typeParam && { label: typeParam, key: "type", onClear: () => setParams({ type: "" }) },
		locationParam && { label: locationParam, key: "loc", onClear: () => setParams({ location: "" }) },
		searchParam && { label: `"${searchParam}"`, key: "q", onClear: () => setParams({ search: "" }) },
	].filter(Boolean) as { label: string; key: string; onClear: () => void }[];

	return (
		<div className="animate-fade-in" style={{ animationDelay: "40ms" }}>
			{/* Filter bar — sticks right below the header */}
			<div
				className="sticky z-20 -mx-6 px-6 py-3 border-b backdrop-blur-md"
				style={{
					top: "var(--header-height)",
					background: "color-mix(in srgb, var(--bg) 92%, transparent)",
					borderColor: "var(--border)",
				}}
			>
				<div className="flex flex-wrap items-center gap-2.5">
					{/* Search */}
					<div className="relative flex-1 min-w-[180px] max-w-xs">
						<svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: "var(--text-muted)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
							<circle cx="11" cy="11" r="8" />
							<path strokeLinecap="round" d="m21 21-4.35-4.35" />
						</svg>
						<input
							type="text"
							value={searchParam}
							onChange={(e) => setParams({ search: e.target.value })}
							placeholder="Search company or role"
							className="w-full rounded-md border py-1.5 pl-8 pr-3 text-sm outline-none transition-colors focus:ring-2"
							style={{
								background: "var(--bg-raised)",
								borderColor: "var(--border)",
								color: "var(--text-primary)",
								// @ts-expect-error CSS custom property
								"--tw-ring-color": "var(--accent-dim)",
							}}
						/>
					</div>

					{/* Category */}
					<select
						value={typeParam}
						onChange={(e) => setParams({ type: e.target.value })}
						className="rounded-md border py-1.5 pl-2.5 pr-7 text-sm outline-none transition-colors cursor-pointer focus:ring-2"
						style={{
							background: "var(--bg-raised)",
							borderColor: "var(--border)",
							color: "var(--text-primary)",
							// @ts-expect-error CSS custom property
							"--tw-ring-color": "var(--accent-dim)",
						}}
					>
						<option value="">All categories</option>
						{CATEGORIES.map((c) => (
							<option key={c} value={c}>{c}</option>
						))}
					</select>

					{/* Location */}
					<div className="relative">
						<svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: "var(--text-muted)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
							<path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
							<path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 0 1 15 0Z" />
						</svg>
						<input
							type="text"
							value={locationParam}
							onChange={(e) => setParams({ location: e.target.value })}
							placeholder="Location"
							className="w-32 rounded-md border py-1.5 pl-8 pr-3 text-sm outline-none transition-colors focus:ring-2"
							style={{
								background: "var(--bg-raised)",
								borderColor: "var(--border)",
								color: "var(--text-primary)",
								// @ts-expect-error CSS custom property
								"--tw-ring-color": "var(--accent-dim)",
							}}
						/>
					</div>

					{/* Counts + active filter chips */}
					<div className="flex items-center gap-2 ml-auto">
						{activeFilters.map((f) => (
							<button
								key={f.key}
								type="button"
								onClick={f.onClear}
								className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium transition-opacity hover:opacity-70"
								style={{ background: "var(--accent-dim)", color: "var(--accent)" }}
							>
								{f.label}
								<span>&times;</span>
							</button>
						))}
						<span className="text-xs tabular-nums" style={{ color: "var(--text-muted)" }}>
							{filtered.length.toLocaleString()} result{filtered.length !== 1 ? "s" : ""}
						</span>
					</div>
				</div>
			</div>

			{/* Table */}
			<div className="mt-4 rounded-lg border overflow-hidden" style={{ borderColor: "var(--border)" }}>
				<div className="overflow-x-auto">
					<table className="w-full text-[15px]" style={{ color: "var(--text-primary)" }}>
						<thead>
							<tr style={{ background: "var(--bg-inset)", borderColor: "var(--border)" }} className="border-b">
								{(
									[
										["company", "Company"],
										["role", "Role"],
										["location", "Location"],
										["category", "Category"],
										["daysOld", "Posted"],
									] as [SortKey, string][]
								).map(([key, label]) => (
									<th
										key={key}
										className="text-left py-2.5 px-4 text-[13px] font-semibold tracking-wide uppercase cursor-pointer select-none transition-colors"
										style={{ color: sortKey === key ? "var(--accent)" : "var(--text-tertiary)" }}
										onClick={() => toggleSort(key)}
									>
										{label}
										<SortArrow active={sortKey === key} dir={sortDir} />
									</th>
								))}
								<th className="py-2.5 px-4 w-20" />
							</tr>
						</thead>
						<tbody>
							{visible.map((job, i) => (
								<tr
									key={`${job.company}-${job.role}-${job.location}-${i}`}
									className="border-b transition-colors duration-75 group/row"
									style={{ borderColor: "color-mix(in srgb, var(--border) 50%, transparent)" }}
									onMouseEnter={(e) => e.currentTarget.style.background = "var(--accent-dim)"}
									onMouseLeave={(e) => e.currentTarget.style.background = ""}
								>
									<td className="py-2.5 px-4 font-medium whitespace-nowrap">
										{job.isFaang && (
											<span
												className="inline-block w-1.5 h-1.5 rounded-full mr-1.5 align-middle"
												style={{ background: "var(--accent)" }}
												title="FAANG+"
											/>
										)}
										{job.companyUrl && job.companyUrl !== "#" ? (
											<a
												href={job.companyUrl}
												target="_blank"
												rel="noopener noreferrer"
												className="hover:underline underline-offset-2 transition-colors"
												style={{ color: "var(--text-primary)" }}
											>
												{job.company}
											</a>
										) : (
											job.company
										)}
									</td>
									<td className="py-2.5 px-4 max-w-[320px]" style={{ color: "var(--text-secondary)" }}>
										<span className="line-clamp-1">{job.role}</span>
									</td>
									<td className="py-2.5 px-4 text-[13px]" style={{ color: "var(--text-tertiary)" }}>
										{job.location}
									</td>
									<td className="py-2.5 px-4 text-[13px] font-medium" style={{ color: "var(--text-tertiary)" }}>
										{CATEGORY_SHORT[job.category] ?? job.category}
									</td>
									<td className="py-2.5 px-4">
										<AgeBadge days={job.daysOld} display={job.ageDisplay ?? `${job.daysOld}d`} />
									</td>
									<td className="py-2.5 px-4 text-right">
										<a
											href={job.applyUrl}
											target="_blank"
											rel="noopener noreferrer"
											className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[13px] font-semibold transition-all opacity-60 group-hover/row:opacity-100"
											style={{ color: "var(--accent)", background: "var(--accent-dim)" }}
										>
											Apply
											<svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
												<path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
											</svg>
										</a>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>

				{visibleCount < sorted.length && (
					<div ref={sentinelRef} className="py-6 flex justify-center">
						<div className="h-1 w-32 rounded-full overflow-hidden" style={{ background: "var(--border)" }}>
							<div
								className="h-full w-full animate-shimmer"
								style={{
									backgroundSize: "200% 100%",
									backgroundImage: "linear-gradient(to right, transparent, var(--accent-dim), transparent)",
								}}
							/>
						</div>
					</div>
				)}

				{sorted.length === 0 && (
					<div className="py-20 text-center">
						<p className="text-sm" style={{ color: "var(--text-muted)" }}>No roles match your filters.</p>
					</div>
				)}
			</div>
		</div>
	);
}
