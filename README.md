# Summer 2026 Internships

A Next.js 14 app that displays internship roles from [SimplifyJobs/Summer2026-Internships](https://github.com/SimplifyJobs/Summer2026-Internships) in a filterable table. Data is fetched on page load and cached at the edge for 12 hours.

## Setup

1. **Clone and install**

   ```bash
   npm install
   ```

2. **Run the app**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000). On first load, the app fetches and caches data from GitHub.

## Features

- **Filterable table**: Filter by role type, location, and search (company/role)
- **URL-persisted filters**: Share filtered views via URL params (`?type=&location=&search=`)
- **Sortable columns**: Company, Role, Location, Category, Age
- **Direct apply links**: Each row links to the real job page (not Simplify)
- **Age badges**: Green (new), blue (≤7d), amber (≤14d), gray (older)
- **FAANG+ badge**: Dot on company names

## How it works

- **Serverless**: The page fetches from GitHub on each request. Next.js caches the result at the edge for 12 hours.
- **On refresh**: A refresh serves cached data; after 12 hours the next request triggers a fresh fetch.
- **Vercel-ready**: No file system, no cron, no env vars required. Deploy and it works.

## Deployment

### Vercel

1. Deploy to Vercel
2. No configuration needed — it just works
