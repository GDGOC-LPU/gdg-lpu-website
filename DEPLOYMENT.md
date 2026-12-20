# GDG LPU Website & Private CRM — Production Deployment Guide

## 1. Architecture
- **Framework:** Next.js 16 (App Router, TypeScript, Tailwind CSS) (`Dockerfile` provided)
- **Public Routes:** `/`, `/about`, `/events`, `/events/[id]`, `/our-team`, `/projects`, `/resources`, `/join`, `/contact`
- **Private Portals (not linked on public UI):** `/organizer` (`/organizer/login`), `/team` (`/team/login`, `/team/register`, `/team/pending`, `/team/dashboard`), `/reset-password`
- **Security Proxy:** All CRM/auth mutations run through server-side Next.js route handlers (`/api/auth/*`, `/api/crm/*`, `/api/recruitment-public/*`, `/api/team-public/*`) with HttpOnly cookies (`Secure` enforced over HTTPS / `x-forwarded-proto=https` / `COOKIE_SECURE=true`) and server-only `BACKEND_API_KEY`.

## 2. Required Production Environment Variables
Copy `.env.example` and configure on your hosting platform (e.g., Vercel, Cloudflare, Docker, Render, Railway):
- `BACKEND_API_URL=https://<backend-domain>/api/v1`
- `BACKEND_ORIGIN=https://<backend-domain>`
- `NEXT_PUBLIC_BACKEND_ORIGIN=https://<backend-domain>`
- `BACKEND_API_KEY=<matches backend X_API_KEY>` (NEVER prefix with `NEXT_PUBLIC_`)
- `COOKIE_SECURE=true`

## 3. Build & Run
```bash
npm ci
npx tsc --noEmit
npm run build
npm run start
```

## 4. Domain, DNS & HTTPS Checklist
1. Point apex/www domain (`gdglpu.in`) to frontend host with TLS/HTTPS enforced.
2. Point API subdomain (`api.gdglpu.in`) to FastAPI host with TLS/HTTPS enforced.
3. Set `FRONTEND_URL` and `ALLOWED_ORIGINS` on backend to exact HTTPS frontend origins.

## 5. Rollback
Re-deploy the previous verified Git commit or container image tag on your hosting provider and verify `/`, `/join`, `/organizer/login`, `/team/login`.
