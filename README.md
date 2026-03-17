# PURE Patient Portal

**Executive Health & Wellness — Patient-Facing Labs Dashboard**

A luxury patient portal built for PURE Executive Health & Wellness. Designed with the philosophy: *"Amex Black Card meets Apple Health."*

## Features (Phase 1)

- **Login** — Supabase-ready auth UI with demo mode
- **Dashboard** — Health overview with quick stats, priority alerts, and key trends
- **Lab Results** — All biomarkers with status badges, range bars, and expandable 12-month trend charts
- **AI Health Insights** — Prioritized AI-generated analysis of lab trends
- **Secure Messaging** — HIPAA-style encrypted messaging with care team

## Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Charts | Recharts |
| Icons | Lucide React |
| Auth (Phase 2) | Supabase |
| Hosting | Vercel |

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Open in browser
open http://localhost:3000
```

## Deploying to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

Or connect the GitHub repo at [vercel.com/new](https://vercel.com/new).

## Project Structure

```
src/
├── app/
│   ├── login/page.tsx          # Login screen
│   ├── dashboard/
│   │   ├── page.tsx            # Main dashboard
│   │   ├── labs/page.tsx       # Lab results browser
│   │   ├── insights/page.tsx   # AI health insights
│   │   └── layout.tsx          # Dashboard shell + sidebar
│   └── messages/
│       ├── page.tsx            # Secure messaging
│       └── layout.tsx          # Messages shell
├── components/
│   ├── Sidebar.tsx             # Navigation sidebar
│   ├── LabCard.tsx             # Individual lab result card
│   ├── LabTrendChart.tsx       # Recharts trend visualization
│   ├── InsightCard.tsx         # AI insight card
│   └── MessageThread.tsx       # Message conversation UI
├── data/
│   ├── mockLabs.ts             # Mock lab data + types
│   ├── mockMessages.ts         # Mock messaging data
│   └── aiInsights.ts           # Mock AI insights
└── lib/
    └── supabase.ts             # Supabase client (Phase 2)
```

## Phase 2 Roadmap

- [ ] Connect Supabase auth (real login)
- [ ] Dr. Chrono EHR integration (real lab data)
- [ ] Four Pillars Health Assessment integration
- [ ] Push notifications for new results
- [ ] PDF lab report export
- [ ] Appointment booking

## Design

- **Theme:** Dark navy (#0a0e1a) + gold (#c9a84c) accents
- **Mobile-first** responsive layout
- **Glass morphism** card effects
- **Smooth animations** on all interactions

---

Built for PURE Executive Health & Wellness · Coral Gables, FL
