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
| Framework | React 19 (Vite) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Routing | React Router 7 |
| Charts | Recharts |
| Icons | Lucide React |
| Auth (Phase 2) | Supabase |

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Open in browser
open http://localhost:5173
```

## Firebase Notifications Setup

1. Create a Firebase project and enable **Cloud Messaging**.
2. In Firebase Console, create a **Web Push certificate key pair** and copy the VAPID key.
3. Add these environment variables in `.env`:

```bash
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_VAPID_KEY=
```

4. Keep `public/firebase-messaging-sw.js` Firebase config in sync with the same project values.
5. On app start, the project now initializes Firebase messaging, requests notification permission, and generates an FCM token.

Use `bootstrapNotifications()` result in your auth/profile flow to send the FCM token to your backend for targeted push notifications.

## Project Structure

```
src/
├── components/         # Shared UI components
│   ├── Sidebar.tsx
│   ├── LabCard.tsx
│   ├── LabTrendChart.tsx
│   ├── InsightCard.tsx
│   └── MessageThread.tsx
├── data/              # Mock data and types
│   ├── mockLabs.ts
│   ├── mockMessages.ts
│   └── aiInsights.ts
├── lib/               # Utility functions and clients
│   └── supabase.ts
├── pages/             # Route components
│   ├── Login.tsx
│   ├── Dashboard.tsx
│   ├── Labs.tsx
│   ├── Insights.tsx
│   └── Messages.tsx
├── styles/            # Global styling
│   └── globals.css
├── App.tsx            # Main routing logic
└── main.tsx           # Application entry point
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
