# GDG LPU — Official Website & Integrated CRM Portal

Official website and integrated CRM/CMS administration dashboard for **Google Developer Groups on Campus — Lovely Professional University (GDG LPU)**.

## Stack
- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide Icons
- **Backend:** FastAPI, MongoDB, Redis (`GDGOC-LPU/gdg-backend`, extended from `reinvent-backend`)

## Public Pages
- `/` — Home (Hero, Community Stats, What We Do, Upcoming Events, Tech Ecosystem, Community Showcase, Final CTA)
- `/about` — About GDG LPU, Mission, Vision, What We Believe, Why Join
- `/events` & `/events/[id]` — Event discovery with category/timeframe filters & detail views
- `/team` — Chapter Organisers & Team Members filterable by dynamic departments
- `/projects` — Community-built projects with tech stack & links
- `/resources` — Verified developer learning hub
- `/join` — Membership information & configurable registration link

## CRM Admin Portal (`/admin`)
- Authenticated via `/admin/login` (HttpOnly JWT cookies via Next.js server routes; `X-API-KEY` remains server-side only)
- Role-based access control (`super_admin`, `admin`, `event_manager`, `content_manager`, `viewer`)
- Manage Events (with cover upload & preview), Organisers, Team & Departments, Projects, Resources, Announcements, and Site Content

## Local Setup
1. Copy `.env.example` to `.env.local` and configure:
   ```env
   BACKEND_API_URL=http://localhost:8000/api/v1
   BACKEND_ORIGIN=http://localhost:8000
   BACKEND_API_KEY=your_backend_x_api_key
   NEXT_PUBLIC_BACKEND_ORIGIN=http://localhost:8000
   ```
2. Install dependencies and run:
   ```bash
   npm install
   npm run dev
   ```
