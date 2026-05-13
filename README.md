# CampusConnect

Student-first campus marketplace: find peer services and academic essentials (textbooks, calculators, and similar items) in one place—with profiles, listings, requests, and messaging backed by Supabase.

*Pilot: built and tested with Colby College students.*

**Live demo:** [campusconnectme.vercel.app](https://campusconnectme.vercel.app)

---

## Problem

On campus, help and deals usually live in **group chats, DMs, word of mouth, and ad-hoc posts**. That makes it harder to **vet who you’re meeting**, **compare options and prices**, **track requests**, and **keep communication in one thread**.

## Solution

CampusConnect puts **peer services** and **essentials** behind the same app: browse listings and provider profiles, post a service or item, send requests, and follow up through **dashboards**, **booking threads** (for services), and **notifications**—instead of chasing ten different chats.

## What makes it different

- Built for **students and campus workflows**, not generic gig listings.  
- **Services + essentials** in one product, with separate data models so each stays clear.  
- **Requester and provider / buyer and seller** paths both get first-class screens (browse, inbox, accept/decline, completion).  
- **Structured listings and statuses** instead of “who replied in which group?”  

## Features (what’s in the repo)

- Browse peer services; service detail pages; provider profiles  
- List a service; list essentials (`/essentials/new`)  
- Service **booking requests** and **essentials requests**  
- **Booking messages** on service bookings (thread per `booking_requests` row)  
- **Notifications** (header bell with **CSS shake/glow** for unreads and optional **chime** — see `components/notifications-menu.tsx`, `lib/notifications/play-soft-notification-chime.ts`)  
- **Reviews** for completed service flows (writes to `reviews`)  
- **Supabase Auth**, PostgreSQL data, **RLS** (policy examples in `supabase/policies/`)  
- **Next.js App Router**, **TypeScript**, **Tailwind CSS**  

## System design

Users hit a **Next.js** UI. Auth and data go through **Supabase** (Auth + Postgres). The app uses the Supabase client from server components, server actions, and client islands; **RLS** on the database is meant to enforce who can read and write what—not the frontend alone.

```mermaid
flowchart TD
    A[Student User] --> B[Next.js Frontend]
    B --> C[Authentication Flow]
    B --> D[Browse Services]
    B --> E[Browse Essentials]
    B --> F[List Service or Essential]
    B --> G[Request or Booking Flow]

    C --> H[Supabase Auth]
    D --> I[Service Listings Table]
    E --> J[Essentials Table]
    F --> I
    F --> J
    G --> K[Requests / Bookings Table]
    G --> L[Messages / Request Thread]

    I --> M[Supabase PostgreSQL Database]
    J --> M
    K --> M
    L --> M
    H --> M

    M --> B
    B --> N[Notifications UI]
    N --> A
```

**How it maps to the codebase**

- **Next.js** serves pages and runs server actions; interactive pieces use client components where needed.  
- **Auth**: Supabase session (see `middleware.ts`, `lib/supabase/server.ts`, `lib/supabase/client.ts`).  
- Listings: **`service_listings`** (services) and **`essentials`** (items).  
- Requests: **`booking_requests`** (services) and **`essentials_requests`** (items). Optional buyer note on essentials lives on the **`essentials_requests`** row; there is no separate essentials message table in this repo.  
- Service chat: **`booking_messages`** tied to **`booking_requests`**.  
- **`notifications`** backs bell/inbox fetches and inserts from booking and essentials flows.  
- **`reviews`** stores post-completion service feedback.  

## Database design

Names below match **`.from(...)` usage** in `app/` and `lib/`. Your Supabase project must define these tables and matching **RLS** (start from `supabase/policies/`).

| Table | Purpose |
|-------|---------|
| `profiles` | Profile row per user (e.g. display name), keyed to auth identity. |
| `service_listings` | Service posts (metadata, pricing, owner, visibility). |
| `essentials` | Item listings (textbooks, calculators, etc.: type, listing mode, price, seller, availability). |
| `booking_requests` | Service bookings (requester, provider, listing, status). |
| `essentials_requests` | Item requests from buyer to seller (status; optional `message` field on the row). |
| `booking_messages` | Chat lines for a service booking thread. |
| `notifications` | Rows powering the notification bell / inbox patterns. |
| `reviews` | Ratings/reviews after completed service bookings. |

For column-level truth, use your Supabase Table Editor or migrations—this file is a map of **table names and roles**, not full DDL.

## User flows

**Services**

1. Browse → open provider/listing detail → submit a booking request.  
2. Provider accepts or declines.  
3. Both sides use the **booking message** thread.  
4. Completion flow in the UI, then requester can leave a **review** (inserts into `reviews`).  

**Essentials**

1. Browse items → request an item (seller accepts or declines).  
2. Pickup and payment stay **between students** (app doesn’t process payments).  
3. Seller can mark the request completed and **mark the listing unavailable** when appropriate.  

## Tech stack

| Layer | Stack |
|--------|--------|
| App | Next.js (App Router), React, TypeScript |
| Styling | Tailwind CSS |
| Data / auth | Supabase (PostgreSQL, Auth, RLS) |
| Hosting | Vercel + env vars in the dashboard (see below) |

## Repo layout

| Path | Notes |
|------|--------|
| `app/` | Routes, layouts, server actions |
| `components/` | Header, notifications, booking UI, essentials UI, forms |
| `lib/` | Fetch helpers, types, Supabase usage |
| `middleware.ts` | Auth/session edge behavior |
| `supabase/policies/` | **Example** SQL for RLS—apply in your own project |

**Useful routes:** `/`, `/browse`, `/browse/[listingId]`, `/essentials`, `/essentials/new`, `/essentials/requests`, `/list-service`, `/my-requests`, `/my-services`, `/account`, `/sign-in`, `/sign-up`, `/choose-listing`, `/provider/[providerId]`.

## Security (RLS)

Intent in the example policies: users manage **their** listings; providers see **their** booking requests; sellers see **their** essentials requests; browsing respects **active / available** flags. **Ship policies in Supabase** that match your schema; the anon key in the browser is not a security boundary by itself.

## How to run locally

1. Clone the repo.  
2. `npm install`  
3. Copy **`.env.example`** → **`.env.local`**. Set only **public** variables (never commit secrets or service-role keys):  
   - `NEXT_PUBLIC_SUPABASE_URL`  
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`  
4. In Supabase: enable your auth provider(s); under Auth → URL configuration, allow `http://localhost:3000` (and production URLs when deployed).  
5. Create tables and apply **RLS** consistent with `supabase/policies/` and how the code queries data.  
6. `npm run dev` → [http://localhost:3000](http://localhost:3000)  

## Try it with two accounts

Use two browsers or one + **private/incognito** so sessions stay separate. Sign up two users, have one **list** (service or essential), the other **request**, then exercise **My Services** / **Essentials requests**, messages, and notifications. RLS must allow the reads/writes your flows need.

## Deployment

Deploy on **Vercel** (or similar). Set the same **`NEXT_PUBLIC_`** variables in the host environment. Point Supabase Auth redirect URLs at your production domain (including the [live demo](https://campusconnectme.vercel.app) if that’s where the app runs).

## Challenges

- Serving **two marketplaces** without burying either side in the nav.  
- Keeping screens simple while covering **services, essentials, requests, chat, and notifications**.  
- Splitting **`service_listings` / `essentials`** and **`booking_requests` / `essentials_requests`** so RLS and queries stay understandable.  
- Making **services vs. essentials** obvious in copy and routes.  
- **Notifications** that feel useful (bell, refresh/invalidate patterns) without noise.  
- **Deploying** with `.env` discipline and matching Supabase config.  

## Skills

- Full-stack TypeScript with **Next.js App Router**  
- Component UI with **Tailwind**  
- **Supabase** schema and RLS awareness  
- Marketplace flows: browse → detail → request → dashboard  
- Auth-bound server actions and SSR-friendly Supabase clients  

## Future work

- Admin / moderation tooling  
- Deeper campus-specific configuration  
- Real-time messaging upgrades  
- Stronger search and filters  
- Essentials **images** (storage + RLS)  
- Mobile polish  
- Optional payments / verification  

## Author

**Christian Dwamenah Opoku**
