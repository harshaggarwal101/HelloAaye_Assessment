<div align="center">

<img src="docs/flowcrm-banner.svg" alt="FlowCRM — Full-Stack B2B SaaS & Lead Management CRM" width="100%" />

<br />

[![Live Website](https://img.shields.io/badge/Live_Website-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://hello-aaye-assessment.vercel.app)
[![Admin CRM](https://img.shields.io/badge/Admin_CRM-%2Fadmin-4F46E5?style=for-the-badge&logo=lock&logoColor=white)](https://hello-aaye-assessment.vercel.app/admin)
[![Backend API](https://img.shields.io/badge/Backend_API-Render-46E3B7?style=for-the-badge&logo=render&logoColor=09090B)](https://helloaaye-assessment.onrender.com/api/health)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=09090B)](https://react.dev)
[![Express 5](https://img.shields.io/badge/Express-5-3F3F46?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)

**A production-oriented B2B SaaS platform pairing a conversion-focused public website and validated inquiry capture flow with an authenticated, role-based Lead Management CRM.**

[Live Demo](#-live-demo) · [Screenshots](#-screenshots) · [Architecture](#-architecture) · [Features](#-features) · [RBAC & Security](#-rbac--security-posture) · [Local Setup](#-local-setup) · [API Reference](#-api-reference)

</div>

---

## 🌐 Live Demo

| Component | URL | Notes |
| :--- | :--- | :--- |
| **Public SaaS Website** | https://hello-aaye-assessment.vercel.app | Marketing site, interactive preview & inquiry capture |
| **Lead Management CRM** | https://hello-aaye-assessment.vercel.app/admin | Protected by HttpOnly JWT authentication (`/admin/login`) |
| **Backend Health Check** | https://helloaaye-assessment.onrender.com/api/health | Database & service status endpoint |
| **OpenAPI Specification** | https://helloaaye-assessment.onrender.com/api/docs | OpenAPI 3.0 JSON schema |

> [!NOTE]
> Production uses a **first-party same-site API proxy** in [`client/vercel.json`](client/vercel.json) (`/api/*` → Render backend) so HttpOnly authentication cookies remain first-party (`SameSite=Lax`) across Safari, iOS, Chrome, and Firefox.

---

## 📸 Screenshots

### Public SaaS Website

| Hero & Navigation | Pricing Tiers (Monthly / Annual) |
| :---: | :---: |
| ![Landing Page](screenshots/landing-page.png) | ![Pricing Section](screenshots/pricing-section.png) |

| Contact Sales & Product Inquiry Form |
| :---: |
| ![Contact Form](screenshots/contact-form.png) |

### Lead Management CRM (`/admin`)

| Secure CRM Sign In (`/admin/login`) | CRM Overview & Live KPIs |
| :---: | :---: |
| ![Admin Login](screenshots/admin-login.png) | ![CRM Overview Dashboard](screenshots/admin-dashboard.png) |

| Inquiries Management (Search, Filters & Scoring) | Analytics & Conversion Funnel |
| :---: | :---: |
| ![All Inquiries Page](screenshots/inquiries-page.png) | ![Analytics Page](screenshots/analytics-page.png) |

| Settings, Preferences & System Health |
| :---: |
| ![Settings Page](screenshots/settings.png) |

<details>
<summary><strong>Additional CRM Views (Optional screenshot slots)</strong></summary>

| Kanban Lead Pipeline | Inquiry Detail Drawer | Follow-ups Calendar |
| :---: | :---: | :---: |
| *Optional: `screenshots/kanban-pipeline.png`* | *Optional: `screenshots/inquiry-drawer.png`* | *Optional: `screenshots/followups-calendar.png`* |

</details>

---

## 🏗 Architecture

```mermaid
flowchart LR
    V[Visitor / Admin Browser] -->|HTTPS| VC[Vercel Frontend<br/>React 19 + Vite + Tailwind v4]
    VC -->|"/api/* Same-Site Rewrite"| EX[Render Backend<br/>Express 5 + Helmet + JWT Cookies]
    EX --> MW[Auth · RBAC · Rate Limit · Sanitizer]
    MW --> SVC[Scoring · Duplicates · CSV · Email · Audit]
    SVC --> DB[(MongoDB Atlas<br/>Mongoose 9 + Indexes + $facet Aggregations)]
```

### Lead Lifecycle

```mermaid
stateDiagram-v2
    [*] --> New: Public Inquiry Submitted (INQ-YYMMDD-XXXXX)
    New --> Contacted
    Contacted --> Qualified
    Qualified --> ProposalSent: Proposal Sent
    ProposalSent --> Negotiation
    Negotiation --> Converted
    Negotiation --> Lost
    New --> Archived: Admin Archive
    Converted --> Archived: Admin Archive
    Archived --> New: Admin Restore
```

---

## ✨ Features

### 1. Public SaaS Website (`/`)
- **Responsive Navigation:** Sticky navbar with `IntersectionObserver` scroll-spy section highlighting, mobile drawer, CRM Portal link, Demo CTA, and independent light/dark theme toggle.
- **Interactive Product Showcase:** Hero CRM preview, tabbed Product Preview (`Inquiry & Pipeline`, `CRM Lead Record`, `MongoDB Analytics`), asymmetric Capabilities grid, 4-step workflow, Solutions by team, Pricing tiers with monthly/annual toggle, representative use cases, and accessible FAQ accordion.
- **Compliance & Routing:** Dedicated `/privacy`, `/terms`, and `/404` pages, SEO & Open Graph metadata, `robots.txt` (disallowing `/admin`), `sitemap.xml`, and global React `ErrorBoundary`.

### 2. Upgraded Product Inquiry Form
- **Searchable Country Selector:** Filterable country picker with automatic dial-code prefixing and country-aware phone validation.
- **Rich Capture & Attribution:** Industry & Company Size selectors, live message character counter (`0 / 3000`), Privacy Policy consent checkbox, and automatic UTM/referrer source attribution (`Direct`, `Organic Search`, `Referral`, `Social Media`, `Campaign`).
- **Spam & Duplicate Protection:** Hidden honeypot field (`website`), IP-based rate limiting (`express-rate-limit`), rapid double-click deduplication, and instant confirmation screen with a copyable Reference ID (`INQ-YYMMDD-XXXXX`).

### 3. Authenticated Lead Management CRM (`/admin`)
- **Secure Authentication:** [AdminLogin](client/src/pages/AdminLogin.jsx) backed by `bcryptjs` password hashing, HttpOnly JWT cookies (`flowcrm_token`), `401` session-expiry interception, and CLI-only admin seeding (`npm run seed:admin`).
- **CRM Overview & Analytics:** 8 live KPI cards, date-range filters (`Today`, `7d`, `30d`, `90d`, `This year`, `All time`, `Custom`) with client timezone alignment, and interactive Recharts visualizations powered by MongoDB `$facet` aggregations (trends over time, conversion funnel, status distribution, geography, industry, company size, source attribution, and average first-response time).
- **Inquiry Management:** Debounced search (name, company, email, phone, reference ID), multi-facet filtering, server-side sorting, real MongoDB pagination, user-scoped **Saved Views**, bulk actions, soft archive/restore, permanent deletion (`super_admin`), formula-safe CSV export, and previewed CSV batch import.
- **Kanban Lead Pipeline:** Drag-and-drop 7-column Kanban board with accessible stage selectors and automatic rollback if backend confirmation fails.
- **360° Inquiry Detail Drawer:** Inline contact editing (recalculates score), transparent `0–100` rule-based score breakdown, custom/suggested tags, duplicate submission warnings, private internal notes CRUD, follow-up scheduling/completion, and chronological activity timeline.
- **Productivity & Governance:** Follow-ups list + month calendar view, idempotent overdue follow-up reminders, in-app notifications dropdown, `Cmd+K` / `Ctrl+K` global command search, keyboard shortcuts (`?`), Team & Role Management, Activity & Audit Logs, and independent CRM `Light / Dark / System` theme persistence.

---

## 🎯 Deterministic Lead Scoring (0–100)

Every inquiry is scored transparently on the server ([`leadScoringService.js`](server/services/leadScoringService.js)) and classified as **High** (`70+`), **Medium** (`45–69`), or **Low** (`<45`):

| Scoring Factor | Max Points | Rule Criteria |
| :--- | :---: | :--- |
| **Email Domain** | `25` | Corporate domain (`+25`) vs. generic webmail (`+5`) |
| **Company Size** | `25` | `1000+` (`+25`), `201–1000` (`+20`), `51–200` (`+15`), `11–50` (`+10`), `1–10` (`+5`) |
| **Inquiry Detail & Intent** | `20` | Message length (`+5` to `+12`) + buying-intent keywords (`+8`) |
| **Industry Fit** | `15` | High-fit B2B verticals (`+15`) vs. general (`+8`) |
| **Acquisition Source** | `10` | `Referral` (`+10`), `Organic Search`/`Campaign` (`+7`), `Direct` (`+5`), `Other` (`+4`) |
| **Contact Completeness** | `5` | Both company name and phone provided (`+5`) |

---

## 🔐 RBAC & Security Posture

### Role-Based Access Control Matrix

| Capability | `super_admin` | `admin` | `sales_rep` |
| :--- | :---: | :---: | :---: |
| View & work **assigned** leads, notes, follow-ups | ✅ | ✅ | ✅ |
| View & search **all / unassigned / archived** leads | ✅ | ✅ | ❌ |
| Assign or reassign leads to team members | ✅ | ✅ | ❌ |
| Archive / restore inquiries & CSV batch import | ✅ | ✅ | ❌ |
| Export CSV *(scoped strictly to authorized leads)* | ✅ | ✅ | ✅ *(Own assigned only)* |
| View Activity & Audit Logs / System Health | ✅ | ✅ | ❌ |
| Provision, edit, deactivate, or reset team users | ✅ | ❌ | ❌ |
| Permanently delete inquiries | ✅ | ❌ | ❌ |

### Application Security Controls
- **HttpOnly Cookie Auth + Same-Site Proxy:** JWT stored in `HttpOnly`, `SameSite`, `Secure` (prod) cookies—never `localStorage`.
- **CSRF & CORS Defense:** Origin allow-list via `cors({ credentials: true })` plus `verifyMutationOrigin` on state-changing requests.
- **Injection & Payload Hardening:** Recursive `$` / `.` / prototype key sanitization ([`sanitizeInput.js`](server/middleware/sanitizeInput.js)), `asQueryString()` query coercion, `256kb` payload size cap (`413`), and `helmet` headers.
- **Abuse & Export Protection:** `express-rate-limit` on `/api/auth/login`, `/api/inquiry`, and `/api/*`; honeypot anti-bot field; and `CWE-1236` spreadsheet formula-injection escaping (`'=`, `'+`, `'-`, `'@`) in CSV exports.

---

## 🛠 Tech Stack & Performance

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, React Router 7, Axios, Recharts 3, Framer Motion 12, Lucide React |
| **Backend** | Node.js, Express 5, Mongoose 9, `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `helmet`, `express-rate-limit`, `nodemailer` |
| **Database** | MongoDB Atlas (7 models with compound indexes & `$facet` aggregation pipelines) |
| **Testing** | Node Test Runner (`node:test`), `supertest`, `mongodb-memory-server`, Vitest, React Testing Library, ESLint |

- **Bundle Optimization:** Lazy-loaded CRM routes and all 8 admin tabs + Rolldown vendor chunk splitting (`charts-vendor`, `motion-vendor`, `react-vendor`), reducing `AdminDashboard` from `614 kB` down to `22.86 kB` (`6.55 kB` gzipped) and avoiding unnecessary `/auth/me` calls on public pages.

---

## 📁 Folder Structure

```text
HelloAaye_Assessment/
├── client/
│   ├── public/                 # favicon.svg, robots.txt, sitemap.xml
│   ├── src/
│   │   ├── api/                # client.js (withCredentials + 401 interceptor), authApi, inquiryApi, crmApi
│   │   ├── components/
│   │   │   ├── admin/          # AdminLayout, OverviewTab, InquiriesTab, PipelineTab, FollowUpsTab, AnalyticsTab, TeamTab, ActivityLogsTab, SettingsTab, InquiryDetailDrawer, CsvImportModal
│   │   │   ├── ui/             # Button, Badge, Modal, ConfirmDialog, Drawer, CommandPalette, Feedback
│   │   │   └── ...             # Navbar, Hero, ProductPreview, Features, HowItWorks, Solutions, Pricing, Testimonials, FAQ, ContactSection, Footer
│   │   ├── context/            # AuthContext, ThemeContext, AdminThemeContext, ToastContext
│   │   ├── data/               # countries.js, crmConstants.js
│   │   ├── hooks/              # useDebounce.js, useDocumentTitle.js
│   │   ├── pages/              # Home, AdminLogin, AdminDashboard, PrivacyPolicy, Terms, NotFound
│   │   └── tests/              # Vitest + RTL test suite
│   ├── .env.example
│   ├── vercel.json             # Same-site /api/* rewrite + SPA fallback
│   └── vite.config.js          # Rolldown code-splitting + Vitest config
├── server/
│   ├── config/                 # db.js, env.js
│   ├── controllers/            # auth, inquiry, note, followUp, analytics, notification, activityLog, savedView, system
│   ├── middleware/             # authMiddleware, validateInquiry, sanitizeInput, rateLimiter, errorMiddleware
│   ├── models/                 # Inquiry, User, InternalNote, FollowUp, Notification, ActivityLog, SavedView
│   ├── routes/                 # Modular Express 5 routers
│   ├── scripts/                # seedAdmin.js, resetInquiries.js
│   ├── services/               # leadScoringService, duplicateService, activityService, notificationService, emailService, csvService, resetService
│   ├── tests/                  # Integration, RBAC, security, analytics & cleanup test suite
│   ├── utils/                  # AppError.js, asyncHandler.js, validators.js
│   ├── .env.example
│   ├── app.js
│   └── server.js
├── docs/
│   └── flowcrm-banner.svg      # Animated README SVG banner
└── screenshots/
```

---

## 💻 Local Setup

### 1. Backend Setup (`server/`)

```bash
cd server
npm install
cp .env.example .env
```

Update `server/.env` with your MongoDB URI, a strong 32+ character `JWT_SECRET`, and initial Super Admin credentials:

```env
PORT=8000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/flowcrm_local
JWT_SECRET=replace_with_a_long_random_secret_at_least_32_chars
JWT_EXPIRES_IN=7d
ALLOWED_ORIGINS=http://localhost:5173
COOKIE_SAME_SITE=lax
INITIAL_ADMIN_NAME=System Administrator
INITIAL_ADMIN_EMAIL=admin@flowcrm.local
INITIAL_ADMIN_PASSWORD=ChangeMeStrongPassword123!
```

### 2. Initialize the First Super Admin

No public admin registration endpoint exists. Seed your initial `super_admin` safely:

```bash
npm run seed:admin
```

*(Optional fresh-launch cleanup to wipe legacy inquiries and orphaned records without dropping the database or deleting users:)*

```bash
npm run db:reset-inquiries -- --confirm=DELETE_ALL_INQUIRIES --db=<your_database_name>
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup (`client/`)

```bash
cd client
npm install
cp .env.example .env
```

Ensure `client/.env` points to your local API:

```env
VITE_API_URL=http://localhost:8000/api
```

Start the frontend:

```bash
npm run dev
```

<details>
<summary><strong>Optional SMTP Email Configuration (server/.env)</strong></summary>

Email notifications (inquiry acknowledgements, sales alerts, assignment emails) remain gracefully disabled unless SMTP variables are configured:

```env
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
SMTP_FROM=FlowCRM <noreply@flowcrm.example>
SALES_NOTIFICATION_EMAIL=sales@flowcrm.example
```

</details>

---

## 🧪 Testing & Quality Checks

```bash
# Backend integration, RBAC, security, analytics & cleanup tests (13 suites)
cd server && npm test

# Frontend ESLint, component tests (4 suites), and production build
cd client && npm run lint && npm test && npm run build
```

---

## 📡 API Reference

<details>
<summary><strong>Expand full REST API endpoint table</strong></summary>

| Group | Method & Path | Access | Description |
| :--- | :--- | :--- | :--- |
| **System** | `GET /api/health` | Public | Service & MongoDB connection health |
| **System** | `GET /api/docs` | Public | OpenAPI 3.0 JSON specification |
| **System** | `GET /api/system/status` | Admin+ | Version, DB, SMTP status & counts |
| **Public** | `POST /api/inquiry` | Public | Submit inquiry (rate-limited, validated, honeypot) |
| **Auth** | `POST /api/auth/login` | Public | Authenticate & set HttpOnly `flowcrm_token` cookie |
| **Auth** | `POST /api/auth/logout` | Any | Clear `flowcrm_token` cookie & log sign-out |
| **Auth** | `GET /api/auth/me` | Auth | Fetch current user & capabilities |
| **Auth** | `PATCH /api/auth/profile` | Auth | Update display name, title & CRM preferences |
| **Auth** | `PATCH /api/auth/password` | Auth | Change password (verifies current password) |
| **Users** | `GET /api/users/team` | Auth | List active team members for assignment labels |
| **Users** | `GET /api/users` | Admin+ | List all user accounts |
| **Users** | `POST / PATCH /api/users(/:id)` | Super Admin | Provision, edit, deactivate, or reset users |
| **Inquiries** | `GET /api/inquiries` | Auth | Search, multi-filter, sort, paginate & facets |
| **Inquiries** | `GET /api/inquiries/:id` | Auth (Scoped) | Lead record, notes, follow-ups, duplicates, timeline |
| **Inquiries** | `PATCH /api/inquiries/:id` | Auth (Scoped) | Edit lead fields & recalculate score |
| **Inquiries** | `PATCH /api/inquiries/:id/status` | Auth (Scoped) | Update pipeline stage |
| **Inquiries** | `PATCH /api/inquiries/:id/assign` | Admin+ | Assign or unassign sales representative |
| **Inquiries** | `PATCH /api/inquiries/:id/tags` | Auth (Scoped) | Update lead tags |
| **Inquiries** | `PATCH /api/inquiries/:id/archive \| restore` | Admin+ | Soft archive or restore inquiry |
| **Inquiries** | `DELETE /api/inquiries/:id` | Super Admin | Permanently delete inquiry & related records |
| **Inquiries** | `POST /api/inquiries/bulk` | Auth (Scoped) | Bulk assign, status, tag, archive, restore, delete |
| **Inquiries** | `GET /api/inquiries/export` | Auth (Scoped) | Formula-safe CSV export |
| **Inquiries** | `POST /api/inquiries/import` | Admin+ | Validated CSV batch import (max 250 rows) |
| **Notes** | `GET \| POST /api/notes/inquiry/:inquiryId` | Auth (Scoped) | List or add private internal notes |
| **Notes** | `PATCH \| DELETE /api/notes/:noteId` | Author / Super Admin | Edit or delete internal notes |
| **Follow-ups** | `GET \| POST /api/follow-ups` | Auth (Scoped) | List or schedule follow-up reminders |
| **Follow-ups** | `PATCH /api/follow-ups/:id/complete` | Auth (Scoped) | Mark follow-up completed |
| **Follow-ups** | `DELETE /api/follow-ups/:id` | Auth (Scoped) | Delete follow-up |
| **Analytics** | `GET /api/analytics/overview` | Auth (Scoped) | `$facet` aggregation KPIs, funnel & charts |
| **Notifications** | `GET /api/notifications` | Auth | List notifications & sync overdue follow-ups |
| **Notifications** | `PATCH /api/notifications/read-all \| :id/read` | Auth | Mark notifications as read |
| **Audit** | `GET /api/activity-logs` | Admin+ | Searchable, paginated audit trail |
| **Views** | `GET \| POST \| DELETE /api/saved-views` | Auth | Manage user-scoped saved filter views |

</details>

---

## 🚀 Deployment (Vercel + Render + MongoDB Atlas)

1. **Render (Backend)**
   - **Root Directory:** `server` | **Build:** `npm install` | **Start:** `npm start`
   - **Environment Variables:** `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `ALLOWED_ORIGINS=https://hello-aaye-assessment.vercel.app`, `COOKIE_SAME_SITE=lax`
   - Run `npm run seed:admin` once in the Render shell (and `npm run db:reset-inquiries` if resetting legacy data).
2. **Vercel (Frontend)**
   - **Root Directory:** `client` | **Build:** `npm run build` | **Output:** `dist`
   - **Environment Variable:** `VITE_API_URL=/api` (uses the same-site `/api/*` rewrite in [`client/vercel.json`](client/vercel.json))

---

## 👤 Author

**Harsh Aggarwal**  
GitHub: [@harshaggarwal101](https://github.com/harshaggarwal101)
