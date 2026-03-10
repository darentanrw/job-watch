import { Suspense } from "react";
import { getCachedJobs } from "@/lib/fetcher";
import { InternshipTable } from "@/components/InternshipTable";

export default async function Home() {
	const { jobs, updatedAt } = await getCachedJobs();

	const updatedAtFormatted = new Date(updatedAt).toLocaleDateString("en-US", {
		month: "short",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	});

	return (
		<div className="min-h-screen">
			<header
				className="sticky top-0 z-30 border-b backdrop-blur-md"
				style={{
					height: "var(--header-height)",
					background: "color-mix(in srgb, var(--bg) 85%, transparent)",
					borderColor: "var(--border)",
				}}
			>
				<div className="max-w-[1400px] mx-auto px-6 h-full flex items-center justify-between gap-4">
					<div className="animate-fade-in">
						<h1 className="font-display text-2xl tracking-tight" style={{ color: "var(--text-primary)" }}>
							Summer 2026 Internships
						</h1>
						<p className="text-sm mt-0.5" style={{ color: "var(--text-tertiary)" }}>
							<a
								href="https://github.com/SimplifyJobs/Summer2026-Internships"
								target="_blank"
								rel="noopener noreferrer"
								className="underline underline-offset-2 hover:opacity-80 transition-opacity"
								style={{ color: "var(--accent)" }}
							>
								SimplifyJobs
							</a>
							{" "}&middot; {jobs.length.toLocaleString()} roles
						</p>
					</div>
					<p className="text-xs whitespace-nowrap animate-fade-in" style={{ color: "var(--text-muted)", animationDelay: "80ms" }}>
						Updated {updatedAtFormatted}
					</p>
				</div>
			</header>

			<main className="max-w-[1400px] mx-auto px-6 pb-12">
				<Suspense
					fallback={
						<div className="py-20 flex flex-col items-center gap-3">
							<div className="h-1 w-48 rounded-full overflow-hidden" style={{ background: "var(--border)" }}>
								<div
									className="h-full w-full animate-shimmer"
									style={{
										backgroundSize: "200% 100%",
										backgroundImage: "linear-gradient(to right, transparent, var(--accent-dim), transparent)",
									}}
								/>
							</div>
							<p className="text-sm" style={{ color: "var(--text-muted)" }}>Loading&hellip;</p>
						</div>
					}
				>
					<InternshipTable jobs={jobs} />
				</Suspense>
			</main>
		</div>
	);
}
